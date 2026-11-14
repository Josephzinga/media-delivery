package handlers

import (
	"net/http"
	"net/url"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

type UserHandler struct {
	userSrv *services.UserService
}

type CreateProfileReq struct {
	FirstName string  `json:"first_name" binding:"required"`
	LastName  string  `json:"last_name" binding:"required"`
	Bio       *string `json:"bio"`
	AvatarUrl url.URL `json:"avatar_url"`
	Address   *string `json:"address"`
}

func NewUserHandler(userSrv *services.UserService) *UserHandler {
	return &UserHandler{userSrv}
}


func (h *UserHandler) CreateUser(c *gin.Context) {
	
} 

func (h *UserHandler) ListClients(c *gin.Context) {

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	ctx := c.Request.Context()

	clients, err := h.userSrv.GetUsersByRole(ctx, models.Role("client"), page, limit)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur interne du serveur."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true, "data": clients, "limit": limit, "page": page})

}

func (h *UserHandler) CreateProfile(c *gin.Context) {
	var req CreateProfileReq
	userID, _ := c.Get("userID")
	userUUID, _ := uuid.Parse(userID.(string))

	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}

	profile := &models.Profiles{
		UserID:    userUUID,
		FirstName: req.FirstName,
		LastName:  req.LastName,
		Address:   req.Address,
		AvatarUrl: req.AvatarUrl,
		Bio:       req.Bio,
	}
	ctx := c.Request.Context()
	newProfile, err := h.userSrv.CreateProfile(ctx, profile)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	utils.RespondCreated(c, newProfile, "Profile crée avec succès.")

}

func (h *UserHandler) LIstUsers(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	role := c.DefaultQuery("role", "client")
	ctx := c.Request.Context()

	users, err := h.userSrv.GetMany(ctx, role, limit, page)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur interne du serveur."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"ok": true, "data": users, "limit": limit, "page": page})

}

func (h *UserHandler) DeleteUser(c *gin.Context) {
	id := c.Param("id")
	ctx := c.Request.Context()
	userID, err := uuid.Parse(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Id invalide uuid attendue"})
		return
	}
	if err := h.userSrv.Delete(ctx, userID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "erreur interne du serveur."})
		return
	}

	c.JSON(http.StatusAccepted, gin.H{"ok": true, "message": "Utilisateur supprimer avec succès."})
}

// GetMe retourne les infos de l'utilisateur connecté
func (h *UserHandler) GetMe(c *gin.Context) {
	userID, _ := c.Get("userID")
	userRole, _ := c.Get("userRole")
	userEmail, _ := c.Get("userEmail")
	userPhoneNumber, _ := c.Get("userPhoneNumber")
	userUUID, _ := uuid.Parse(userID.(string))
	ctx := c.Request.Context()

	profile, err := h.userSrv.GetProfile(ctx, userUUID)
	if err != nil {
		utils.RespondError(c, err)
		return
	}
	user := &models.User{ID: userUUID, Role: models.Role(userRole.(string)), PhoneNumber: userPhoneNumber.(*string), Email: userEmail.(*string), Profile: profile}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"user":    user,
	})
}
