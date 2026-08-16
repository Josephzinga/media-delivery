package handlers

import (
	"fmt"
	"log"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

type MediaHandler struct {
	mediaSrv *services.MediaService
	minioSrv *services.MinIOService
}

// CreateMediaRequest représente la requête de création
type CreateMediaRequest struct {
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	Type        string `json:"media_type" binding:"required,oneof=video audio image document"`
	ProjectID   string `json:"project_id"`
}

func NewMediaHandler(mediaSrv *services.MediaService, minioSrv *services.MinIOService) *MediaHandler {
	return &MediaHandler{
		mediaSrv: mediaSrv, minioSrv: minioSrv,
	}
}

// CreateMedia crée une entrée média (avant upload)
func (h *MediaHandler) CreateMedia(c *gin.Context) {
	var req CreateMediaRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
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

func (h *MediaHandler) GetObject(c *gin.Context) {
	ctx := c.Request.Context()
	objectName := c.Param("name")
	object, err := h.minioSrv.GetObject(ctx, "task", objectName)
	if err != nil {
		utils.RespondError(c, err)
	}
	log.Printf("Object: %v \n", object)

	c.JSON(http.StatusOK, gin.H{"ok": true, "object": object})
}

func (h *MediaHandler) ListObjects(c *gin.Context) {
	ctx := c.Request.Context()
	bucketName := c.Param("bucket")
	prefix := c.DefaultQuery("prefix", "/")
	limitString := c.DefaultQuery("limit", "10")
	pageString := c.DefaultQuery("page", "0")

	limit, err := strconv.Atoi(limitString)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "La limite dois être un entier valide."})
	}
	page, err := strconv.Atoi(pageString)

	fmt.Println(limit, page)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Le nombre de page dois être un entier valide."})
	}

	objects, err := h.minioSrv.ListObjects(ctx, bucketName, fmt.Sprintf("%s/", prefix))
	if err != nil {
		utils.RespondError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"ok": true, "objects": objects})
}

// handlers/admin_tree.go
func (h *MediaHandler) GetBucketChildren(c *gin.Context) {
	bucket := c.Param("bucket")
	prefix := c.Query("prefix") // vide = racine du bucket

	children, err := h.minioSrv.ListChildren(c.Request.Context(), bucket, prefix)
	if err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}
	c.JSON(http.StatusOK, children)
}

func (h *MediaHandler) GetBucketTree(c *gin.Context) {
	bucket := c.Param("bucket")
	tree, err := h.minioSrv.BuildTree(c.Request.Context(), bucket)
	if err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}
	c.JSON(http.StatusOK, tree)
}

func (h *MediaHandler) ListBuckets(c *gin.Context) {
	buckets, err := h.minioSrv.ListBuckets(c.Request.Context())
	if err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
	}

	c.JSON(http.StatusOK, gin.H{"data": buckets})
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
