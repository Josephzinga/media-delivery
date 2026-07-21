package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
)

// LoginRequest représente la requête de connexion
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
}

type RegisterRequest struct {
	Email       string      `json:"email" binding:"email"`
	Password    string      `json:"password" binding:"required,min=6"`
	PhoneNumber string      `json:"phone_number" binding:"max=20"`
	FullName    string      `json:"full_name" binding:"max=100"`
	Role        models.Role `json:"role" binding:"omitempty,oneof=admin client staff"`
}

func (h *Handler) Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Vérifier si l'email existe déjà
	existing, err := h.media.db.GetUserByEmail(req.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur serveur"})
		return
	}
	if existing != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Cet email est déjà utilisé"})
		return
	}

	// Hasher le mot de passe
	hashedPassword, err := h.auth.HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur hash mot de passe"})
		return
	}

	// Déterminer le rôle (par défaut client)
	role := models.RoleClient
	if req.Role != "" {
		role = models.Role(req.Role)
	}

	user := &models.User{
		ID:       uuid.New(),
		Email:    req.Email,
		Password: hashedPassword,
		Name:     req.Name,
		Role:     role,
		Active:   true,
	}

	if err := h.media.db.CreateUser(user); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur création utilisateur"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Utilisateur créé avec succès",
		"user": gin.H{
			"id":        user.ID,
			"email":     user.Email,
			"full_name": user.FullName,
			"role":      user.Role,
		},
	})
}

// Login authentifie un utilisateur et retourne les tokens
func (h *Handler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// TODO: Récupérer l'utilisateur depuis la DB
	// Pour le développement, créer un utilisateur admin par défaut
	user := &models.User{
		Email: req.Email,
		Role:  models.RoleAdmin,
	}

	// Vérifier mot de passe (implémenter avec repository réel)
	if req.Password != "admin123" { // TEMPORAIRE - remplacer par hash
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Identifiants invalides"})
		return
	}

	accessToken, refreshToken, err := h.auth.GenerateToken(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur génération token"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"access_token":  accessToken,
		"refresh_token": refreshToken,
		"token_type":    "Bearer",
		"expires_in":    h.cfg.JWT.Expiry.Seconds(),
	})
}

// RefreshToken renouvelle l'access token
func (h *Handler) RefreshToken(c *gin.Context) {
	var req struct {
		RefreshToken string `json:"refresh_token" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	newToken, err := h.auth.RefreshAccessToken(req.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"access_token": newToken,
		"token_type":   "Bearer",
	})
}

// GetMe retourne les infos de l'utilisateur connecté
func (h *Handler) GetMe(c *gin.Context) {
	userID, _ := c.Get("userID")
	userRole, _ := c.Get("userRole")
	userEmail, _ := c.Get("userEmail")

	c.JSON(http.StatusOK, gin.H{
		"id":    userID,
		"email": userEmail,
		"role":  userRole,
	})
}

// HealthCheck endpoint de santé
func (h *Handler) HealthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status":    "ok",
		"service":   "media-delivery-api",
		"timestamp": time.Now(),
	})
}
