package handlers

import (
	"net/http"

	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

type UploadHandler struct {
	uploadSrv *services.UploadService
}
type InitUploadRequest struct {
	FileName  string    `json:"file_name" binding:"required"`
	TotalSize uint      `json:"total_size" binding:"required"`
	MimeType  string    `json:"mime_type" binding:"required"`
	MediaID   uuid.UUID `json:"media_id" binding:"required"`
}

func NewUploadHandler(uploadSrv *services.UploadService) *UploadHandler {
	return &UploadHandler{uploadSrv: uploadSrv}
}

func (h *UploadHandler) InitUpload(c *gin.Context) {
	var req InitUploadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	data, err := h.uploadSrv.Init(c.Request.Context(), req.FileName, req.TotalSize, req.MimeType, req.MediaID)
	if err != nil {
		utils.RespondError(c, err) // ton helper mapping err → status code
		return
	}
	c.JSON(http.StatusOK, data)
}

func (h *UploadHandler) UploadChunk(c *gin.Context) {
	uploadID := c.Param("uploadId")
	chunkIndex, err := strconv.Atoi(c.PostForm("chunk_index"))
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

	progress, err := h.uploadSrv.SaveChunk(c.Request.Context(), uploadID, chunkIndex, file)
	if err != nil {
		utils.RespondError(c, err)
		return
	}
	c.JSON(http.StatusOK, progress)
}

func (h *UploadHandler) CompleteUpload(c *gin.Context) {
	uploadID := c.Param("uploadId")
	bucketName := c.DefaultQuery("bucket", "task")
	result, err := h.uploadSrv.Complete(c.Request.Context(), uploadID, bucketName)
	if err != nil {
		utils.RespondError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "Upload terminé avec succès.",
		"data":    result,
	})
}
