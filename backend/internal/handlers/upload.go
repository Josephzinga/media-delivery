package handlers

import (
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/services"
)

var redisClient = services.GetRedisClient() // À remplacer par injection propre

// InitUploadRequest initialise une session d'upload
type InitUploadRequest struct {
	FileName  string `json:"file_name" binding:"required"`
	TotalSize int64  `json:"total_size" binding:"required"`
	MimeType  string `json:"mime_type" binding:"required"`
	MediaID   string `json:"media_id" binding:"required"`
}

// InitUpload crée une session d'upload par chunks
func (h *Handler) InitUpload(c *gin.Context) {
	var req InitUploadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	uploadID := uuid.New().String()
	chunkSize := h.cfg.Upload.ChunkSize
	totalChunks := int((req.TotalSize + chunkSize - 1) / chunkSize)

	// Créer le dossier temporaire pour les chunks
	uploadDir := filepath.Join("/tmp/uploads", uploadID)
	os.MkdirAll(uploadDir, 0755)

	// Stocker les métadonnées dans Redis (simplifié - utiliser une struct réelle)
	ctx := c.Request.Context()
	redisClient.Set(ctx, "upload:"+uploadID+":media_id", req.MediaID, 24*time.Hour)
	redisClient.Set(ctx, "upload:"+uploadID+":filename", req.FileName, 24*time.Hour)
	redisClient.Set(ctx, "upload:"+uploadID+":total_size", req.TotalSize, 24*time.Hour)
	redisClient.Set(ctx, "upload:"+uploadID+":total_chunks", totalChunks, 24*time.Hour)
	redisClient.Set(ctx, "upload:"+uploadID+":mime_type", req.MimeType, 24*time.Hour)

	c.JSON(http.StatusOK, gin.H{
		"upload_id":    uploadID,
		"chunk_size":   chunkSize,
		"total_chunks": totalChunks,
	})
}

// UploadChunk reçoit un chunk et le stocke
func (h *Handler) UploadChunk(c *gin.Context) {
	uploadID := c.Param("uploadId")
	chunkIndexStr := c.PostForm("chunk_index")
	chunkIndex, err := strconv.Atoi(chunkIndexStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "chunk_index invalide"})
		return
	}

	file, _, err := c.Request.FormFile("chunk")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "chunk manquant"})
		return
	}
	defer file.Close()

	// Sauvegarder le chunk
	chunkPath := filepath.Join("/tmp/uploads", uploadID, fmt.Sprintf("chunk_%d", chunkIndex))
	out, err := os.Create(chunkPath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur sauvegarde chunk"})
		return
	}
	defer out.Close()

	_, err = io.Copy(out, file)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur écriture chunk"})
		return
	}

	// Marquer le chunk comme reçu dans Redis
	ctx := c.Request.Context()
	redisClient.SAdd(ctx, "upload:"+uploadID+":chunks", chunkIndex)

	// Vérifier la progression
	totalChunks, _ := redisClient.Get(ctx, "upload:"+uploadID+":total_chunks").Int()
	receivedChunks, _ := redisClient.SCard(ctx, "upload:"+uploadID+":chunks").Result()

	c.JSON(http.StatusOK, gin.H{
		"chunk_index":      chunkIndex,
		"received":         receivedChunks,
		"total_chunks":     totalChunks,
		"progress_percent": float64(receivedChunks) / float64(totalChunks) * 100,
	})
}

// CompleteUpload assemble les chunks et upload vers MinIO
func (h *Handler) CompleteUpload(c *gin.Context) {
	uploadID := c.Param("uploadId")
	ctx := c.Request.Context()

	// Récupérer les métadonnées
	mediaID, _ := redisClient.Get(ctx, "upload:"+uploadID+":media_id").Result()
	fileName, _ := redisClient.Get(ctx, "upload:"+uploadID+":filename").Result()
	mimeType, _ := redisClient.Get(ctx, "upload:"+uploadID+":mime_type").Result()

	// Assembler le fichier final
	uploadDir := filepath.Join("/tmp/uploads", uploadID)
	finalPath := filepath.Join(uploadDir, "final_"+fileName)
	finalFile, err := os.Create(finalPath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur création fichier final"})
		return
	}

	// Lire les chunks dans l'ordre
	chunkIndex := 0
	for {
		chunkPath := filepath.Join(uploadDir, fmt.Sprintf("chunk_%d", chunkIndex))
		chunkData, err := os.ReadFile(chunkPath)
		if err != nil {
			break // Plus de chunks
		}
		finalFile.Write(chunkData)
		chunkIndex++
	}
	finalFile.Close()

	// Obtenir la taille finale
	stat, _ := os.Stat(finalPath)

	// Upload vers MinIO
	objectName := fmt.Sprintf("uploads/%s/%s", mediaID, fileName)
	// Note: Dans l'implémentation réelle, utiliser minio.PutObject avec un reader
	// Simplifié ici — le fichier est copié vers le NAS via le volume partagé
	nasPath := filepath.Join(h.cfg.FFmpeg.MediaPath, objectName)
	os.MkdirAll(filepath.Dir(nasPath), 0755)
	os.Rename(finalPath, nasPath)

	// Mettre à jour la DB
	h.media.UpdateMediaAfterUpload(mediaID, objectName, stat.Size(), mimeType)

	// Lancer le transcodage si c'est une vidéo
	if isVideo(mimeType) {
		go h.ffmpeg.GenerateHLS(ctx, mediaID, nasPath)
		h.media.UpdateMediaStatus(mediaID, models.StatusProcessing, "", objectName)
	}

	// Nettoyer Redis
	redisClient.Del(ctx, "upload:"+uploadID+":media_id")
	redisClient.Del(ctx, "upload:"+uploadID+":filename")
	redisClient.Del(ctx, "upload:"+uploadID+":chunks")

	// Nettoyer le dossier temporaire
	os.RemoveAll(uploadDir)

	c.JSON(http.StatusOK, gin.H{
		"message":     "Upload terminé",
		"media_id":    mediaID,
		"status":      "processing",
		"object_name": objectName,
	})
}

func isVideo(mimeType string) bool {
	return mimeType == "video/mp4" || mimeType == "video/quicktime" || mimeType == "video/x-msvideo" || mimeType == "video/webm"
}
