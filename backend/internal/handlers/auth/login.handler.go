package auth

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/scom/media-delivery/internal/utils"
)

// Login authentifie un utilisateur et retourne les tokens
func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	ctx := c.Request.Context()
	result, err := h.authSrv.Login(ctx, req.Identifier, req.Password)
	if err != nil {
		utils.RespondError(c, err)
		return
	}
	c.SetCookie(
		"access_token",
		result.AccessToken,
		int(h.cfg.JWT.Expiry.Seconds()),
		"/",
		h.cfg.Server.Host,
		h.cfg.Server.Env == "production",
		true,
	)
	c.SetCookie(
		"refresh_token",
		result.RefreshToken,
		int(h.cfg.JWT.RefreshExpiry),
		"/",
		h.cfg.Server.Host,
		h.cfg.Server.Env == "production",
		true,
	)

	utils.RespondSuccess(c, result.User, "Authentification réussie avec succès.")
}
