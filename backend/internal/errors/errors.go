package errors

import (
	"fmt"
	"net/http"
)

// AppError est une erreur applicative avec un code HTTP associé.
// C'est l'equivalent des HttpException de NestJS.
type AppError struct {
	Code       string // Code machine (ex: "USER_NOT_FOUND")
	Message    string // Message lisible pour le client
	StatusCode int    // Code HTTP (404, 400, 401, 403, 500...)
	Err        error  // Erreur interne (optionnel, pour les logs)
}

func (e *AppError) Error() string {
	if e.Err != nil {
		return fmt.Sprintf("[%s] %s: %v", e.Code, e.Message, e.Err)
	}
	return fmt.Sprintf("[%s] %s", e.Code, e.Message)
}

func (e *AppError) Unwrap() error {
	return e.Err
}

// ==================== CONSTRUCTEURS ====================

func NewNotFound(code, message string) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusNotFound}
}

func NewBadRequest(code, message string) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusBadRequest}
}

func NewUnauthorized(code, message string) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusUnauthorized}
}

func NewForbidden(code, message string) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusForbidden}
}

func NewConflict(code, message string) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusConflict}
}

func NewInternal(code, message string, err error) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusInternalServerError, Err: err}

}

func NewTooManyRequests(code, message string) *AppError {
	return &AppError{Code: code, Message: message, StatusCode: http.StatusTooManyRequests}
}

// ==================== ERREURS COMMUNES (singletons) ====================

var (
	ErrInvalidCredentials = NewUnauthorized("INVALID_CREDENTIALS", "Email ou mot de passe incorrect")
	ErrTokenInvalid       = NewUnauthorized("TOKEN_INVALID", "Token invalide ou expire")
	ErrTokenMissing       = NewUnauthorized("TOKEN_MISSING", "Token d'authentification manquant")
	ErrForbidden          = NewForbidden("FORBIDDEN", "Permissions insuffisantes")
	ErrUserNotFound       = NewNotFound("USER_NOT_FOUND", "Utilisateur non trouve")
	ErrMediaNotFound      = NewNotFound("MEDIA_NOT_FOUND", "Media non trouve")
	ErrUploadNotFound     = NewNotFound("UPLOAD_NOT_FOUND", "Session d'upload non trouvee")
	ErrEmailExists        = NewConflict("EMAIL_EXISTS", "Cet email est deja utilise")
	ErrInvalidInput       = NewBadRequest("INVALID_INPUT", "Donnees invalides")
	ErrFileTooLarge       = NewBadRequest("FILE_TOO_LARGE", "Fichier trop volumineux")
	ErrTranscodeFailed    = NewInternal("TRANSCODE_FAILED", "Erreur lors du transcodage", nil)
)
