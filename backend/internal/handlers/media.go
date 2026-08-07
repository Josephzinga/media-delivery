package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/services"
)

type MediaHandler struct {
	mediaSrv *services.MediaService
}

// CreateMediaRequest représente la requête de création
type CreateMediaRequest struct {
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	Type        string `json:"type" binding:"required,oneof=video audio image document"`
	ProjectID   string `json:"project_id"`
}

func NewMediaHandler(mediaSrv *services.MediaService) *MediaHandler {
	return &MediaHandler{
		mediaSrv,
	}
}

// CreateMedia crée une entrée média (avant upload)
func (h *MediaHandler) CreateMedia(c *gin.Context) {
	var req CreateMediaRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("userID")
	ownerID, _ := uuid.Parse(userID.(string))

	var projectID *uuid.UUID
	if req.ProjectID != "" {
		pid, err := uuid.Parse(req.ProjectID)
		if err == nil {
			projectID = &pid
		}
	}

	mediaType := models.MediaType(req.Type)
	media, err := h.mediaSrv.Create(req.Title, req.Description, mediaType, ownerID, projectID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur création média"})
		return
	}

	c.JSON(http.StatusCreated, media)
}

// ListMedia liste les médias accessibles à l'utilisateur
func (h *MediaHandler) ListMedia(c *gin.Context) {
	userID, _ := c.Get("userID")
	userRole, _ := c.Get("userRole")

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))
	if limit > 100 {
		limit = 100
	}

	medias, err := h.mediaSrv.ListMedia(userID.(string), userRole.(string), page, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération médias"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":  medias,
		"page":  page,
		"limit": limit,
	})
}

// GetMedia retourne un média spécifique
func (h *MediaHandler) GetMedia(c *gin.Context) {
	id := c.Param("id")

	media, err := h.mediaSrv.GetMedia(id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
		return
	}
	if media == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Média non trouvé"})
		return
	}

	c.JSON(http.StatusOK, media)
}

// DeleteMedia supprime un média
func (h *MediaHandler) DeleteMedia(c *gin.Context) {
	id := c.Param("id")

	ctx := c.Request.Context()
	if err := h.mediaSrv.DeleteMedia(ctx, id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Média supprimé"})
}
