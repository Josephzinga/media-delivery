package middleware

import (
	"net/http"
	"slices"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

func JWTAuth(authService *services.AuthService) gin.HandlerFunc {
	type AuthCookie struct {
		Cookie *http.Cookie
	}
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		var authCookie, _ = c.Request.Cookie("access_token")

		if authHeader == "" && authCookie == nil {
			c.JSON(http.StatusUnauthorized, utils.Response{
				Success: false,
				Error: &utils.ErrorDetail{
					Code:    "UNAUTHORIZED",
					Message: "Token manquant",
				},
			})
			c.Abort()
			return
		}

		var access_token string

		if authHeader != "" {
			parts := strings.SplitN(authHeader, " ", 2)
			access_token = parts[1]
			if len(parts) != 2 || strings.ToLower(parts[0]) != "bearer" {

				c.JSON(http.StatusUnauthorized, utils.Response{
					Success: false,
					Error: &utils.ErrorDetail{
						Code:    "UNAUTHORIZED",
						Message: "Format token invalide",
					},
				})
				c.Abort()
				return
			}
		}

		access_token = authCookie.Value

		claims, err := authService.ValidateToken(access_token)
		if err != nil {
			c.JSON(http.StatusUnauthorized, utils.Response{
				Success: false,
				Error: &utils.ErrorDetail{
					Code:    "UNAUTHORIZED",
					Message: "Non authentifié où Token invalide",
				},
			})
			c.Abort()
			return
		}

		c.Set("userID", claims.UserID)
		c.Set("userRole", claims.Role)
		c.Set("userEmail", claims.Email)
		c.Set("userPhoneNumber", claims.PhoneNumber)
		c.Next()
	}
}

func RequireRole(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userRole, exists := c.Get("userRole")
		if !exists {
			c.JSON(http.StatusForbidden, gin.H{"error": "Non authentifié"})
			c.Abort()
			return
		}

		roleStr := userRole.(string)
		if slices.Contains(roles, roleStr) {
			c.Next()
			return
		}

		c.JSON(http.StatusForbidden, gin.H{"error": "Permissions insuffisantes"})
		c.Abort()
	}
}
