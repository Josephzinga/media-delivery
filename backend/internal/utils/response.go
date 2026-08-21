package utils

import (
	"errors"
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	apperrorsV1 "github.com/scom/media-delivery/internal/errors"
	apperrosV2 "github.com/scom/media-delivery/pkg/errors"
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
	var appErrV1 *apperrorsV1.AppError
	var appErrV2 *apperrosV2.AppError
	if errors.As(err, &appErrV1) {
		statusCode = appErrV1.StatusCode
		code = appErrV1.Code
		message = appErrV1.Message

		// Log l'erreur interne si presente (pour le debug)
		if appErrV1.Err != nil {
			log.Printf("[ERROR] %s: %v", appErrV1.Code, appErrV1.Err)
		}
	}
	if errors.As(err, &appErrV2) {
		statusCode = appErrV2.StatusCode
		code = appErrV2.Code
		message = appErrV2.Message

		// Log l'erreur interne si presente (pour le debug)
		if appErrV2.Err != nil {
			log.Printf("[ERROR] %s: %v", appErrV2.Code, appErrV2.Err)
		}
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
