package utils

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	apperrors "github.com/scom/media-delivery/internal/errors"
)

// RespondSuccess envoie une reponse 200 avec data
type Response struct {
	Success bool         `json:"success"`
	Data    any          `json:"data,omitempty"`
	Message string       `json:"message,omitempty"`
	Error   *ErrorDetail `json:"error,omitempty"`
}

type ErrorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

func RespondSuccess(c *gin.Context, data interface{}, message string) {
	c.JSON(http.StatusOK, Response{Success: true, Data: data, Message: message})
}

func RespondCreated(c *gin.Context, data interface{}, message string) {
	c.JSON(http.StatusCreated, Response{Success: true, Data: data, Message: message})
}

// RespondError analyse l'erreur et renvoie le bon status HTTP + message.
// C'est l'equivalent d'un ExceptionFilter dans NestJS.
func RespondError(c *gin.Context, err error) {
	// Par defaut: 500 Internal Server Error
	statusCode := http.StatusInternalServerError
	code := "INTERNAL_ERROR"
	message := "Une erreur interne est survenue"

	// Type assertion: est-ce une AppError ?
	if appErr, ok := err.(*apperrors.AppError); ok {
		statusCode = appErr.StatusCode
		code = appErr.Code
		message = appErr.Message

		// Log l'erreur interne si presente (pour le debug)
		if appErr.Err != nil {
			log.Printf("[ERROR] %s: %v", appErr.Code, appErr.Err)
		}
	} else {
		// Erreur generique Go (pas une AppError)
		log.Printf("[ERROR] %v", err)
	}

	c.JSON(statusCode, Response{
		Success: false,
		Error: &ErrorDetail{
			Code:    code,
			Message: message,
		},
	})
}

// RespondErrorWithStatus force un status specifique (rarement utilise)
func RespondErrorWithStatus(c *gin.Context, status int, code, message string) {
	c.JSON(status, Response{
		Success: false,
		Error: &ErrorDetail{
			Code:    code,
			Message: message,
		},
	})
}
