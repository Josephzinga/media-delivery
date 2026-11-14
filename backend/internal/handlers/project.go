package handlers

import (
	"fmt"
	"log"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

type ProjectHandler struct {
	projectSrv *services.ProjectService
}

func NewProjectHandler(projectSrv *services.ProjectService) *ProjectHandler {
	return &ProjectHandler{projectSrv}
}

func (h *ProjectHandler) Create(c *gin.Context) {
	var req services.CreateProjectReq
	log.Println(req.ClientID)
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}
	ctx := c.Request.Context()
	result, err := h.projectSrv.Create(ctx, &req)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	message := fmt.Sprintf("Project %s crée avec succès.", req.Name)
	utils.RespondCreated(c, result, message)
}

func (h *ProjectHandler) Lists(c *gin.Context) {
	_, _ = c.Get("userID")

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.DefaultQuery("search", "")

	projects, err := h.projectSrv.GetMany(c.Request.Context(), page, limit, search)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur interne du serveur"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": projects, "limit": limit, "page": page})

}
