package utils

import (
	"regexp"
	"strings"

	"github.com/scom/media-delivery/internal/errors"
)

var (
	// Au moins 8 caractères
	reMinLength = regexp.MustCompile(`^.{8,}$`)
	// Au moins une majuscule
	reUppercase = regexp.MustCompile(`[A-Z]`)
	// Au moins une minuscule
	reLowercase = regexp.MustCompile(`[a-z]`)
	// Au moins un chiffre
	reDigit = regexp.MustCompile(`[0-9]`)
	// Au moins un caractère spécial
	reSpecial = regexp.MustCompile(`[!@#$%^&*()_+\-=\[\]{};':"\|,.<>\/?]`)
)

// ValidatePassword vérifie la force du mot de passe et retourne une AppError détaillée en français.
func ValidatePassword(password string) *errors.AppError {
	var failures []string

	if !reMinLength.MatchString(password) {
		failures = append(failures, "au moins 8 caractères")
	}
	if !reLowercase.MatchString(password) {
		failures = append(failures, "au moins une minuscule")
	}
	if !reUppercase.MatchString(password) {
		failures = append(failures, "au moins une majuscule")
	}
	if !reDigit.MatchString(password) {
		failures = append(failures, "au moins un chiffre")
	}
	if !reSpecial.MatchString(password) {
		failures = append(failures, "au moins un caractère spécial (!@#$%^&*...)")
	}

	if len(failures) > 0 {
		msg := "Le mot de passe doit contenir : " + strings.Join(failures, ", ") + "."
		return errors.NewBadRequest("WEAK_PASSWORD", msg)
	}
	return nil
}
