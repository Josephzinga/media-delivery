package handlers

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/services"
)

type StreamHandler struct {
	mediaSrv *services.MediaService
	cfg      *config.Config
	ffmpeg   *services.FFmpegService
}

type Quality struct {
	Resolution string `json:"resolution"`
	BandWidth  int    `json:"band_width"`
	Url        string `json:"url"`
}

func NewStreamHandler(mediaSrv *services.MediaService, cfg *config.Config, ffmpegSrv *services.FFmpegService) *StreamHandler {
	return &StreamHandler{
		mediaSrv: mediaSrv,
		cfg:      cfg,
		ffmpeg:   ffmpegSrv,
	}
}

// StreamHLS retourne la playlist master HLS
func (h *StreamHandler) StreamHLS(c *gin.Context) {
	mediaID := c.Param("id")
	mediaUUID, _ := uuid.Parse(mediaID)
	media, err := h.mediaSrv.GetMedia(c.Request.Context(), mediaUUID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
		return
	}
	if media == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Média non trouvé"})
		return
	}

	// Vérifier que le transcodage est terminé
	if media.Status != "ready" && media.HLSPath == nil {
		c.JSON(http.StatusAccepted, gin.H{
			"status":  media.Status,
			"message": "Le média est encore en traitement",
		})
		return
	}

	// Retourner l'URL de la playlist master
	masterURL := fmt.Sprintf("/hls/%s/master.m3u8?token=%s", mediaID, "temp-token")

	c.JSON(http.StatusOK, gin.H{
		"stream_url": masterURL,
		"type":       "hls",
		"key":        media.OriginalURL,
		"qualities": []map[string]any{
			{"resolution": "1920x1080", "bandwidth": 4500000, "url": fmt.Sprintf("/hls/%s/1080p.m3u8", mediaID)},
			{"resolution": "1280x720", "bandwidth": 2500000, "url": fmt.Sprintf("/hls/%s/720p.m3u8", mediaID)},
			{"resolution": "854x480", "bandwidth": 1000000, "url": fmt.Sprintf("/hls/%s/480p.m3u8", mediaID)},
		},
	})
}

// ServeHLS sert les fichiers HLS statiques (segments .ts et playlists .m3u8)
func (h *StreamHandler) ServeHLS(c *gin.Context) {
	mediaID := c.Param("mediaId")
	filePath := c.Param("filepath")

	// TODO: Vérifier le token de sécurité dans les query params
	// token := c.Query("token")
	// if !h.auth.ValidateStreamToken(token, mediaID) { ... }

	// Sécuriser le chemin pour éviter directory traversal
	cleanPath := filepath.Clean(filePath)
	if strings.Contains(cleanPath, "..") {
		c.AbortWithStatus(http.StatusForbidden)
		return
	}

	hlsDir := filepath.Join(h.cfg.FFmpeg.HLSOutputDir, mediaID)
	fullPath := filepath.Join(hlsDir, "")

	log.Println("Le chemin du fichier: ", fullPath)

	// Vérifier que le fichier existe
	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		c.AbortWithStatus(http.StatusNotFound)
		log.Println("Le fichier n'existe pas.")
		return
	}

	// Headers spécifiques pour HLS
	if filepath.Ext(fullPath) == ".m3u8" {
		c.Header("Content-Type", "application/vnd.apple.mpegurl")
		c.Header("Cache-Control", "no-cache")
	} else if filepath.Ext(fullPath) == ".ts" {
		c.Header("Content-Type", "video/mp2t")
		c.Header("Cache-Control", "public, max-age=31536000")
	}

	c.File(fullPath)
}

// DownloadMedia génère une URL de téléchargement présignée
func (h *StreamHandler) DownloadMedia(c *gin.Context) {
	mediaID := c.Param("id")
	mediaUUID, err := uuid.Parse(mediaID)
	ctx := c.Request.Context()
	url, err := h.mediaSrv.GetDownloadURL(ctx, mediaUUID, 15*time.Minute)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"download_url": url,
		"expires_in":   "15m",
	})
}

// RequestTranscode demande le transcodage d'un média
func (h *StreamHandler) RequestTranscode(c *gin.Context) {
	mediaID := c.Param("id")
	mediaUUID, err := uuid.Parse(mediaID)
	media, err := h.mediaSrv.GetMedia(c.Request.Context(), mediaUUID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
		return
	}
	if media == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Média non trouvé"})
		return
	}

	ctx := context.Background()

	// Lancer le transcodage
	inputPath := filepath.Join(h.cfg.FFmpeg.MediaPath, media.OriginalURL.String)
	job, err := h.ffmpeg.GenerateHLS(ctx, mediaUUID, inputPath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusAccepted, gin.H{
		"message": "Transcodage démarré",
		"job_id":  mediaID,
		"status":  job.Status,
	})
}

// TranscodeStatus retourne l'état du transcodage
func (h *StreamHandler) TranscodeStatus(c *gin.Context) {
	mediaID := c.Param("id")

	job := h.ffmpeg.GetJobStatus(mediaID)
	if job == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Aucun transcodage en cours"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"media_id": mediaID,
		"status":   job.Status,
		"progress": job.Progress,
		"error":    job.Error,
	})
}
