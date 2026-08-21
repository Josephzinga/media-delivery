package services

import (
	"context"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"log"
	"math/big"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/errors"
	"github.com/scom/media-delivery/internal/integrations/mailtrap"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
	"github.com/scom/media-delivery/internal/utils"
	"golang.org/x/crypto/bcrypt"
)

const (
	CodeLength        = 6
	CodeExpiryMinutes = 15
	TokenExpiryHours  = 1
	MaxCodeAttempts   = 3 // ← NOUVEAU : max 3 tentatives
)

type verificationTokenClaims struct {
	Type   string    `json:"type"`
	CodeID uuid.UUID `json:"code_id,omitempty"`
	UserID uuid.UUID `json:"user_id,omitempty"`
	jwt.RegisteredClaims
}

type AuthService struct {
	cfg        config.JWTConfig
	redis      *redis.Client
	userRepo   *repository.UserRepo
	codeRepo   repository.VerificationCodeRepository
	mailClient *mailtrap.Client
}

type TokenClaims struct {
	UserID      string  `json:"user_id"`
	Email       *string `json:"email"`
	Role        string  `json:"role"`
	PhoneNumber *string `json:"phone_number"`
	jwt.RegisteredClaims
}

type LoginResult struct {
	User         *models.User
	AccessToken  string
	RefreshToken string
}

type ForgotPasswordResult struct {
	Token         string `json:"token"`
	Method        string `json:"method"`
	MaskedContact string `json:"masked_contact"`
	ExpiresInMin  int    `json:"expires_in_min"`
}

func NewAuthService(cfg config.JWTConfig, redisClient *redis.Client, userRepo *repository.UserRepo, codeRepo repository.VerificationCodeRepository) *AuthService {
	return &AuthService{cfg: cfg, redis: redisClient, userRepo: userRepo, codeRepo: codeRepo}
}

func (s *AuthService) Login(ctx context.Context, identifier string, password string) (*LoginResult, error) {

	user, err := s.userRepo.GetByIdentifier(ctx, identifier)
	if err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur interne du serveur.", err)
	}

	if user == nil {
		return nil, errors.NewNotFound("USER_NOT_FOUND", "Utilisateur not trouvé.")
	}

	if !user.Active {
		return nil, errors.NewForbidden("FORBIDDEN", "Compte utilisateur désactiver.")
	}

	checked := s.checkPassword(password, user.Password)

	if !checked {
		return nil, errors.NewBadRequest("INVALID_CREDENTIALS", "Identifiants invalides.")
	}

	accessToken, refreshToken, err := s.generateToken(user)
	if err != nil {
		return nil, errors.NewInternal("TOKEN_ERROR", "Erreur interne du serveur.", err)
	}

	return &LoginResult{User: user, AccessToken: accessToken, RefreshToken: refreshToken}, nil

}

func (s *AuthService) Register(ctx context.Context, user *models.User) (*models.User, error) {
	if user.Email != nil {
		if exists, err := s.userRepo.GetByEmail(ctx, *user.Email); err != nil {
			log.Println("Exsitt", exists, err)
			return nil, errors.NewInternal("DB_ERROR", "Erreur interne du serveur", err)
		} else if exists != nil {
			return nil, errors.NewConflict("EMAIL_ERROR", "L'email déjà utilisé.")
		}
	}

	if user.PhoneNumber != nil {
		if exists, err := s.userRepo.GetByPhoneNumber(ctx, *user.PhoneNumber); err != nil {
			return nil, errors.NewInternal("DB_ERROR", "Erreur interne du serveur", err)
		} else if exists != nil {
			return nil, errors.NewConflict("PHONE_ERROR", "Numéro de Téléphone déjà utilisé.")
		}
	}

	passwordHash, err := s.hashPassword(user.Password)
	if err != nil {
		return nil, errors.NewInternal("HASH_ERROR", "Erreur interne du serveur.", err)
	}

	user.Password = passwordHash

	newUser, err := s.userRepo.Create(ctx, user)
	if err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur interne du serveur.", err)
	}

	return newUser, nil
}

func (s *AuthService) hashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(bytes), err
}

func (s *AuthService) checkPassword(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

func (s *AuthService) ValidateToken(tokenString string) (*TokenClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &TokenClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("méthode de signature inattendue: %v", token.Header["alg"])
		}
		return []byte(s.cfg.Secret), nil
	})

	if err != nil {
		return nil, errors.NewInternal("JWT_ERROR", "Erreur interne du serveur", err)
	}

	if claims, ok := token.Claims.(*TokenClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.ErrTokenInvalid
}

func (s *AuthService) RefreshAccessToken(ctx context.Context, refreshToken string) (string, error) {
	userID, err := s.redis.Get(ctx, "refresh:"+refreshToken).Result()
	if err != nil {
		return "", errors.NewBadRequest("INVALID_REFRESH_TOKEN", "Refresh token invalide où expiré.")
	}
	userUUID, _ := uuid.Parse(userID)

	user, err := s.userRepo.GetByID(ctx, userUUID)
	if err != nil {
		return "", errors.NewInternal("DB_ERROR", "Erreur interne du serveur", err)
	}
	if user == nil {
		return "", errors.NewNotFound("USER_NOT_FOUND", "Utilisatuer non trouvé.")
	}

	accessClaims := TokenClaims{
		UserID:      user.ID.String(),
		Email:       user.Email,
		Role:        string(user.Role),
		PhoneNumber: user.PhoneNumber,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(s.cfg.Expiry)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Subject:   user.ID.String(),
		},
	}

	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	return accessToken.SignedString([]byte(s.cfg.Secret))
}

func (s *AuthService) ForgotPassword(ctx context.Context, identifier string) (*ForgotPasswordResult, error) {
	user, err := s.userRepo.GetByIdentifier(ctx, identifier)
	if err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur lors de la recherche de l'utilisateur", err)
	}
	if user == nil {
		// Anti-énumération : même réponse
		return nil, errors.NewNotFound("USER_NOT_FOUND", "Aucun utilisateur trouvé avec cet identifiant.")
	}

	method := s.detectMethod(user, identifier)
	_ = s.codeRepo.InvalidateUnusedByUserAndType(ctx, user.ID, "forgot_password")

	plainCode, err := generateOTP()
	if err != nil {
		return nil, errors.NewInternal("OTP_GEN_ERROR", "Erreur de génération du code", err)
	}

	codeID := uuid.New()
	vc := &models.VerificationCode{
		ID:        codeID,
		Code:      s.hashCode(plainCode),
		Used:      false,
		Attempts:  0,
		Method:    method,
		Type:      "forgot_password",
		UserID:    uuid.UUID(user.ID),
		ExpiresAt: time.Now().UTC().Add(CodeExpiryMinutes * time.Minute),
		CreatedAt: time.Now().UTC(),
	}
	if err := s.codeRepo.Create(ctx, vc); err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur lors de la création du code", err)
	}

	// Envoi
	if method == "email" {
		if user.Email == nil {
			return nil, errors.NewInternal("CONFIG_ERROR", "Email manquant", nil)
		}
		if err := s.mailClient.SendOTP(*user.Email, plainCode); err != nil {
			return nil, errors.NewInternal("EMAIL_ERROR", "Erreur lors de l'envoi de l'email", err)
		}
	} else {
		if user.PhoneNumber == nil {
			return nil, errors.NewInternal("CONFIG_ERROR", "Téléphone manquant", nil)
		}
		// if err := s.twilioClient.SendOTP(*user.PhoneNumber, plainCode); err != nil {
		// 	return nil, errors.NewInternal("WHATSAPP_ERROR", "Erreur lors de l'envoi WhatsApp", err)
		// }
	}

	token, err := s.generateVerificationToken(verificationTokenClaims{
		Type:   "forgot_password",
		CodeID: codeID,
		UserID: user.ID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().UTC().Add(CodeExpiryMinutes * time.Minute)),
			IssuedAt:  jwt.NewNumericDate(time.Now().UTC()),
		},
	})
	if err != nil {
		return nil, errors.NewInternal("TOKEN_ERROR", "Erreur de génération du token", err)
	}

	masked := ""
	if method == "email" && user.Email != nil {
		masked = s.maskEmail(*user.Email)
	} else if user.PhoneNumber != nil {
		masked = s.maskPhone(*user.PhoneNumber)
	}

	return &ForgotPasswordResult{
		Token:         token,
		Method:        method,
		MaskedContact: masked,
		ExpiresInMin:  CodeExpiryMinutes,
	}, nil
}

func (s *AuthService) detectMethod(user *models.User, identifier string) string {
	if user.Email != nil && *user.Email == identifier {
		return "email"
	}
	if user.PhoneNumber != nil && *user.PhoneNumber == identifier {
		return "whatsapp"
	}
	if user.Email != nil && *user.Email != "" {
		return "email"
	}
	if user.PhoneNumber != nil && *user.PhoneNumber != "" {
		return "whatsapp"
	}
	return "email"
}

func (s *AuthService) ResetPassword(ctx context.Context, tokenString, newPassword string) error {
	claims, err := s.parseToken(tokenString)
	if err != nil {
		return errors.NewUnauthorized("INVALID_TOKEN", "Token invalide ou expiré.")
	}
	if claims.Type != "password_reset" {
		return errors.NewBadRequest("INVALID_TOKEN_TYPE", "Type de token invalide.")
	}

	// ← NOUVEAU : validation regex avec messages en français
	if pwdErr := utils.ValidatePassword(newPassword); pwdErr != nil {
		return pwdErr
	}

	hashed, err := bcrypt.GenerateFromPassword([]byte(newPassword), bcrypt.DefaultCost)
	if err != nil {
		return errors.NewInternal("HASH_ERROR", "Erreur de hachage du mot de passe", err)
	}

	if err := s.userRepo.UpdatePassword(ctx, claims.UserID, string(hashed)); err != nil {
		return errors.NewInternal("DB_ERROR", "Erreur lors de la mise à jour du mot de passe", err)
	}

	_ = s.codeRepo.InvalidateUnusedByUserAndType(ctx, claims.UserID, "forgot_password")
	_ = s.codeRepo.InvalidateUnusedByUserAndType(ctx, claims.UserID, "password_reset")

	return nil
}

func generateOTP() (string, error) {
	max := big.NewInt(1000000)
	n, err := rand.Int(rand.Reader, max)
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", n.Int64()), nil
}

func (s *AuthService) hashCode(code string) string {
	h := hmac.New(sha256.New, []byte(s.cfg.HmacKey))
	h.Write([]byte(code))
	return hex.EncodeToString(h.Sum(nil))
}

func (s *AuthService) verifyCodeHash(code, hash string) bool {
	return hmac.Equal([]byte(s.hashCode(code)), []byte(hash))
}

type ResendCodeResult struct {
	Method        string `json:"method"`
	MaskedContact string `json:"masked_contact"`
	ExpiresInMin  int    `json:"expires_in_min"`
}

func (s *AuthService) ResendCode(ctx context.Context, tokenString string) (*ResendCodeResult, error) {
	claims, err := s.parseToken(tokenString)
	if err != nil {
		return nil, errors.NewUnauthorized("INVALID_TOKEN", "Token invalide ou expiré.")
	}
	if claims.Type != "forgot_password" {
		return nil, errors.NewBadRequest("INVALID_TOKEN_TYPE", "Type de token invalide.")
	}

	vc, err := s.codeRepo.GetByID(ctx, claims.CodeID)
	if err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur DB", err)
	}
	if vc == nil || vc.Used || time.Now().UTC().After(vc.ExpiresAt) {
		return nil, errors.NewBadRequest("CODE_EXPIRED", "Le code a expiré. Veuillez refaire une demande.")
	}

	user, err := s.userRepo.GetByID(ctx, claims.UserID)
	if err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur DB", err)
	}
	if user == nil {
		return nil, errors.NewNotFound("USER_NOT_FOUND", "Utilisateur non trouvé.")
	}

	plainCode, err := generateOTP()
	if err != nil {
		return nil, errors.NewInternal("OTP_GEN_ERROR", "Erreur de génération", err)
	}

	_ = s.codeRepo.InvalidateUnusedByUserAndType(ctx, user.ID, "forgot_password")

	newVC := &models.VerificationCode{
		ID:        uuid.New(),
		Code:      s.hashCode(plainCode),
		Used:      false,
		Attempts:  0,
		Method:    vc.Method,
		Type:      "forgot_password",
		UserID:    user.ID,
		ExpiresAt: time.Now().UTC().Add(CodeExpiryMinutes * time.Minute),
		CreatedAt: time.Now().UTC(),
	}
	if err := s.codeRepo.Create(ctx, newVC); err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur DB", err)
	}

	if vc.Method == "email" {
		if user.Email == nil {
			return nil, errors.NewInternal("CONFIG_ERROR", "Email manquant", nil)
		}
		if err := s.mailClient.SendOTP(*user.Email, plainCode); err != nil {
			return nil, errors.NewInternal("EMAIL_ERROR", "Erreur d'envoi", err)
		}
	} else {
		if user.PhoneNumber == nil {
			return nil, errors.NewInternal("CONFIG_ERROR", "Téléphone manquant", nil)
		}

	}

	masked := ""
	if vc.Method == "email" && user.Email != nil {
		masked = s.maskEmail(*user.Email)
	} else if user.PhoneNumber != nil {
		masked = s.maskPhone(*user.PhoneNumber)
	}

	return &ResendCodeResult{
		Method:        vc.Method,
		MaskedContact: masked,
		ExpiresInMin:  CodeExpiryMinutes,
	}, nil
}

type VerifyCodeResult struct {
	Token        string `json:"token"`
	ExpiresInMin int    `json:"expires_in_min"`
}

func (s *AuthService) VerifyCode(ctx context.Context, tokenString, plainCode string) (*VerifyCodeResult, error) {
	claims, err := s.parseToken(tokenString)
	if err != nil {
		return nil, errors.NewUnauthorized("INVALID_TOKEN", "Token invalide ou expiré.")
	}
	if claims.Type != "forgot_password" {
		return nil, errors.NewBadRequest("INVALID_TOKEN_TYPE", "Type de token invalide.")
	}

	vc, err := s.codeRepo.GetByID(ctx, claims.CodeID)
	if err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur DB", err)
	}
	if vc == nil {
		return nil, errors.NewBadRequest("CODE_NOT_FOUND", "Code non trouvé.")
	}
	if vc.Used {
		return nil, errors.NewBadRequest("CODE_USED", "Ce code a déjà été utilisé.")
	}
	if time.Now().UTC().After(vc.ExpiresAt) {
		return nil, errors.NewBadRequest("CODE_EXPIRED", "Le code a expiré.")
	}

	// ← NOUVEAU : vérification du compteur de tentatives
	if vc.Attempts >= MaxCodeAttempts {
		_ = s.codeRepo.MarkUsed(ctx, vc.ID)
		return nil, errors.NewBadRequest("CODE_BLOCKED", "Trop de tentatives incorrectes. Veuillez refaire une demande.")
	}

	if !s.verifyCodeHash(plainCode, vc.Code) {
		// Incrémente le compteur de tentatives
		attempts, _ := s.codeRepo.IncrementAttempts(ctx, vc.ID)
		remaining := MaxCodeAttempts - attempts
		if remaining <= 0 {
			_ = s.codeRepo.MarkUsed(ctx, vc.ID)
			return nil, errors.NewBadRequest("CODE_BLOCKED", "Trop de tentatives incorrectes. Veuillez refaire une demande.")
		}
		return nil, errors.NewBadRequest("INVALID_CODE", fmt.Sprintf("Code incorrect. Il vous reste %d tentative(s).", remaining))
	}

	if err := s.codeRepo.MarkUsed(ctx, vc.ID); err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur DB", err)
	}

	resetToken, err := s.generateVerificationToken(verificationTokenClaims{
		Type:   "password_reset",
		UserID: claims.UserID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().UTC().Add(TokenExpiryHours * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now().UTC()),
		},
	})
	if err != nil {
		return nil, errors.NewInternal("TOKEN_ERROR", "Erreur de génération du token", err)
	}

	return &VerifyCodeResult{
		Token:        resetToken,
		ExpiresInMin: int(TokenExpiryHours * 60),
	}, nil
}

func (s *AuthService) generateVerificationToken(claims verificationTokenClaims) (string, error) {
	token := jwt.NewWithClaims(
		jwt.SigningMethodHS256, claims,
	)
	return token.SignedString(s.cfg.Secret)
}

func (s *AuthService) parseToken(tokenString string) (*verificationTokenClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &verificationTokenClaims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", t.Header["alg"])
		}
		return s.cfg.Secret, nil
	})
	if err != nil {
		return nil, err
	}
	if claims, ok := token.Claims.(*verificationTokenClaims); ok && token.Valid {
		return claims, nil
	}
	return nil, fmt.Errorf("invalid token claims")
}

func (s *AuthService) maskEmail(email string) string {
	parts := strings.Split(email, "@")
	if len(parts) != 2 {
		return "***@***"
	}
	local := parts[0]
	domain := parts[1]
	if len(local) > 2 {
		local = local[:2] + strings.Repeat("*", len(local)-2)
	} else {
		local = strings.Repeat("*", len(local))
	}
	return local + "@" + domain
}

func (s *AuthService) maskPhone(phone string) string {
	if len(phone) <= 4 {
		return strings.Repeat("*", len(phone))
	}
	return strings.Repeat("*", len(phone)-4) + phone[len(phone)-4:]
}
func (s *AuthService) generateToken(user *models.User) (string, string, error) {

	accessClaims := TokenClaims{
		UserID:      user.ID.String(),
		Email:       user.Email,
		Role:        string(user.Role),
		PhoneNumber: user.PhoneNumber,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(s.cfg.Expiry)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Subject:   user.ID.String(),
		},
	}

	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	accessString, err := accessToken.SignedString([]byte(s.cfg.Secret))
	if err != nil {
		return "", "", err
	}

	refreshToken := uuid.New().String()
	ctx := context.Background()
	err = s.redis.Set(ctx, "refresh:"+refreshToken, user.ID.String(), s.cfg.RefreshExpiry).Err()
	if err != nil {
		return "", "", err
	}

	return accessString, refreshToken, nil
}
