package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/errors"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

type RawHandler struct {
	minioSrv *services.MinIOService
	mediaSrv *services.MediaService
	userSrv  *services.UserService
}

type ImportRequest struct {
	Bucket      string    `json:"bucket" binding:"required"`
	Key         string    `json:"key" binding:"required"`
	ProjectID   uuid.UUID `json:"project_id" binding:"required"`
	Title       string    `json:"title" binding:"required"`
	Description string    `json:"description"`
}

func NewRawHandler(minioSrv *services.MinIOService, mediaSrv *services.MediaService, userSrv *services.UserService) *RawHandler {
	return &RawHandler{minioSrv: minioSrv, mediaSrv: mediaSrv, userSrv: userSrv}
}

// Preview : infos + accès direct pour les formats lisibles nativement (images, PDF, mp4 h264)
func (h *RawHandler) Preview(c *gin.Context) {
	bucket := c.Query("bucket")
	key := c.Query("key")
	if bucket == "" || key == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "bucket et key requis"})
		return
	}
	stat, err := h.minioSrv.StatObject(c.Request.Context(), bucket, key)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Objet introuvable"})
		return
	}
	// Déjà indexé en base ?
	existing, err := h.mediaSrv.FindByObjectKey(c.Request.Context(), bucket, key)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	if existing == nil {
		utils.RespondError(c, errors.NewBadRequest("NOT_FOUND", "Object non trouvé."))
		return
	}

	url, err := h.minioSrv.PresignedGet(c.Request.Context(), bucket, key, 15*time.Minute)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur génération URL"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"bucket":        bucket,
		"key":           key,
		"size":          stat.Size,
		"mime_type":     stat.ContentType,
		"preview_url":   url,
		"is_indexed":    existing != nil,
		"media_id":      existing.ID,
		"needs_import":  existing == nil,
		"browser_ready": isBrowserPlayable(stat.ContentType), // false pour HEVC/mkv
	})

}

func (h *RawHandler) Download(c *gin.Context) {
	bucket := c.Query("bucket")
	key := c.Query("key")

	url, err := h.minioSrv.PresignedGet(c.Request.Context(), bucket, key, 15*time.Minute)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"download_url": url, "expires_in": "15m"})
}

// Import : transforme un fichier brut en Media indexé (+ déclenche le transcodage si vidéo)
func (h *RawHandler) Import(c *gin.Context) {
	var req ImportRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}
	currentUser, err := h.userSrv.CurrentUser(c)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	media, err := h.mediaSrv.ImportFromObject(c.Request.Context(), services.ImportInput{
		Bucket:      req.Bucket,
		Key:         req.Key,
		ProjectID:   &req.ProjectID,
		Title:       req.Title,
		Description: req.Description,
		OwnerID:     currentUser.ID,
	})
	if err != nil {
		utils.RespondError(c, err)
		return
	}
	c.JSON(http.StatusCreated, media)
}

func isBrowserPlayable(mime string) bool {
	switch mime {
	case "video/mp4", "video/webm", "image/jpeg", "image/png", "image/webp", "application/pdf":
		return true
	default:
		return false
	}
}
