package services

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	cfg   config.JWTConfig
	redis *redis.Client
	db    *repository.PostgresDB
}

type TokenClaims struct {
	UserID      string `json:"user_id"`
	Email       string `json:"email"`
	Role        string `json:"role"`
	PhoneNumber string `json:"phone_number"`
	jwt.RegisteredClaims
}

func NewAuthService(cfg config.JWTConfig, redisClient *redis.Client) *AuthService {
	return &AuthService{cfg: cfg, redis: redisClient}
}

func (s *AuthService) HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(bytes), err
}

func (s *AuthService) CheckPassword(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

func (s *AuthService) GenerateToken(user *models.User) (string, string, error) {
	accessClaims := TokenClaims{
		UserID:      user.ID.String(),
		Email:       user.Email,
		Role:        string(user.Role),
		PhoneNumber: user.PoneNumber,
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

func (s *AuthService) ValidateToken(tokenString string) (*TokenClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &TokenClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("méthode de signature inattendue: %v", token.Header["alg"])
		}
		return []byte(s.cfg.Secret), nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*TokenClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, errors.New("token invalide")
}

func (s *AuthService) RefreshAccessToken(refreshToken string) (string, error) {
	ctx := context.Background()
	userID, err := s.redis.Get(ctx, "refresh:"+refreshToken).Result()
	if err != nil {
		return "", errors.New("refresh token invalide")
	}

	accessClaims := TokenClaims{
		UserID: userID,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(s.cfg.Expiry)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	return accessToken.SignedString([]byte(s.cfg.Secret))
}
