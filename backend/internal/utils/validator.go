package utils

import (
	"reflect"
	"strings"

	"github.com/gin-gonic/gin/binding"
	"github.com/go-playground/locales/fr"
	ut "github.com/go-playground/universal-translator"
	"github.com/go-playground/validator/v10"
	"github.com/scom/media-delivery/internal/errors"
)

var translator ut.Translator

// SetupValidator configure le validateur Gin avec des messages en français.
// À appeler UNE SEULE FOIS au démarrage (dans main.go).
func SetupValidator() {
	if v, ok := binding.Validator.Engine().(*validator.Validate); ok {
		// Utilise le nom du champ JSON au lieu du nom Go
		v.RegisterTagNameFunc(func(fld reflect.StructField) string {
			name := strings.SplitN(fld.Tag.Get("json"), ",", 1)[0]
			if name == "-" {
				return fld.Name
			}
			return name
		})

		frLocale := fr.New()
		uni := ut.New(frLocale, frLocale)
		translator, _ = uni.GetTranslator("fr")

		// Traductions par défaut en français
		registerTranslation(v, "required", "{0} est obligatoire")
		registerTranslation(v, "email", "{0} doit être une adresse email valide")
		registerTranslation(v, "min", "{0} doit contenir au moins {1} caractères")
		registerTranslation(v, "max", "{0} ne doit pas dépasser {1} caractères")
		registerTranslation(v, "len", "{0} doit contenir exactement {1} caractères")
		registerTranslation(v, "gte", "{0} doit être supérieur ou égal à {1}")
		registerTranslation(v, "lte", "{0} doit être inférieur ou égal à {1}")
		registerTranslation(v, "oneof", "{0} doit être l'une des valeurs suivantes : {1}")
		registerTranslation(v, "uuid", "{0} doit être un UUID valide")
	}
}

func registerTranslation(v *validator.Validate, tag, message string) {
	v.RegisterTranslation(tag, translator, func(ut ut.Translator) error {
		return ut.Add(tag, message, true)
	}, func(ut ut.Translator, fe validator.FieldError) string {
		param := fe.Param()
		if param == "" {
			param = ""
		}
		t, _ := ut.T(tag, fe.Field(), param)
		return t
	})
}

// TranslateErrors convertit les erreurs de validation en messages français.
// Usage : if errs := c.ShouldBindJSON(&req); errs != nil { utils.RespondError(c, utils.TranslateErrors(errs)) }
func TranslateErrors(err error) *errors.AppError {
	if validationErrors, ok := err.(validator.ValidationErrors); ok {
		var messages []string
		for _, e := range validationErrors {
			messages = append(messages, e.Translate(translator))
		}
		return errors.NewBadRequest("VALIDATION_ERROR", strings.Join(messages, "; "))
	}
	return errors.NewBadRequest("VALIDATION_ERROR", "Données invalides")
}
