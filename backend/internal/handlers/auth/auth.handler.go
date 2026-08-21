package auth

import (
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
	"github.com/scom/media-delivery/pkg/errors"
)

type AuthHandler struct {
	authSrv *services.AuthService
	userSrv *services.UserService
	cfg     *config.Config
}

// LoginRequest représente la requête de connexion
type LoginRequest struct {
	Identifier string `json:"identifier" binding:"required"`
	Password   string `json:"password" binding:"required,min=6"`
}

type RegisterRequest struct {
	Email       string      `json:"email" binding:"email"`
	Password    string      `json:"password" binding:"required,min=6"`
	PhoneNumber string      `json:"phone_number" binding:"max=20"`
	FullName    string      `json:"full_name" binding:"required,max=100"`
	Role        models.Role `json:"role" binding:"required,omitempty,oneof=admin client staff"`
}

func NewAuthHandler(authSrv *services.AuthService, userSrv *services.UserService, cfg *config.Config) *AuthHandler {
	return &AuthHandler{authSrv: authSrv, userSrv: userSrv, cfg: cfg}
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}
	log.Println("Register request received for email:", req.Email, "and phone number:", req.PhoneNumber)

	ctx := c.Request.Context()
	var email *string
	var phoneNumber *string
	if req.PhoneNumber != "" {
		phoneNumber = &req.PhoneNumber
	}
	if req.Email != "" {
		email = &req.Email
	}
	user := &models.User{
		ID:          uuid.New(),
		FullName:    req.FullName,
		Password:    req.Password,
		Email:       email,
		PhoneNumber: phoneNumber,
		Role:        req.Role,
		Active:      true,
	}

	newUser, err := h.authSrv.Register(ctx, user)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	utils.RespondCreated(c, newUser, "Utilisateur créé avec succès")
}

// RefreshToken renouvelle l'access token
func (h *AuthHandler) RefreshToken(c *gin.Context) {
	refreshToken, err := c.Cookie("refresh_token")
	if err != nil {
		utils.RespondError(c, errors.NewBadRequest("Token invalide où manquant."))
		return
	}
	if refreshToken == "" {
		utils.RespondError(c, errors.NewBadRequest("Token invalide où manquant."))
		return
	}

	newToken, err := h.authSrv.RefreshAccessToken(c.Request.Context(), refreshToken)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	c.SetCookie(
		"access_token",
		newToken,
		int(h.cfg.JWT.Expiry.Seconds()),
		"/",
		h.cfg.Server.Host,
		h.cfg.Server.Env == "production",
		true,
	)
	c.JSON(http.StatusOK, gin.H{
		"success": true,
	})
}

type forgotPasswordRequest struct {
	Identifier string `json:"identifier" binding:"required"`
}

func (h *AuthHandler) ForgotPassword(c *gin.Context) {
	var req forgotPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}

	result, err := h.authSrv.ForgotPassword(c.Request.Context(), req.Identifier)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	utils.RespondSuccess(c, result, "")
}

// ─────────────────────────────────────────────────────────────
// POST /api/auth/resend-code
// ─────────────────────────────────────────────────────────────
type resendCodeRequest struct {
	Token string `json:"token" binding:"required"`
}

func (h *AuthHandler) ResendCode(c *gin.Context) {
	var req resendCodeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}

	result, err := h.authSrv.ResendCode(c.Request.Context(), req.Token)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	utils.RespondSuccess(c, result, "Code renvoyer avec succès.")
}

// ─────────────────────────────────────────────────────────────
// POST /api/auth/verify-code
// ─────────────────────────────────────────────────────────────
type verifyCodeRequest struct {
	Token string `json:"token" binding:"required"`
	Code  string `json:"code" binding:"required,len=6"`
}

func (h *AuthHandler) VerifyCode(c *gin.Context) {
	var req verifyCodeRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}

	result, err := h.authSrv.VerifyCode(c.Request.Context(), req.Token, req.Code)
	if err != nil {
		utils.RespondError(c, err)
		return
	}

	utils.RespondSuccess(c, result, "Mot de passe vérifier avec succès.")
}

// ─────────────────────────────────────────────────────────────
// POST /api/auth/reset-password
// ─────────────────────────────────────────────────────────────
type resetPasswordRequest struct {
	Token       string `json:"token" binding:"required"`
	NewPassword string `json:"new_password" binding:"required,min=8"`
}

func (h *AuthHandler) ResetPassword(c *gin.Context) {
	var req resetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		utils.RespondError(c, utils.TranslateErrors(err))
		return
	}

	if err := h.authSrv.ResetPassword(c.Request.Context(), req.Token, req.NewPassword); err != nil {
		utils.RespondError(c, err)
		return
	}

	utils.RespondSuccess(c, nil, "Mot de passe réinitialisé avec succès.")
}

// HealthCheck endpoint de santé
func (h *AuthHandler) HealthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status":    "ok",
		"service":   "media-delivery-api",
		"timestamp": time.Now(),
	})
}
