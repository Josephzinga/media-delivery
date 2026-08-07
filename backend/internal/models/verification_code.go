package models

import (
	"time"

	"github.com/google/uuid"
)


type VerificationCode struct {
	ID        uuid.UUID `json:"id" db:"id"`
	Code      string    `json:"-" db:"code"` // hashed
	Used      bool      `json:"used" db:"used"`
	Attempts  int       `json:"attempts" db:"attempts"` // compteur de tentatives
	Method    string    `json:"method" db:"method"`     // "email" | "whatsapp"
	Type      string    `json:"type" db:"type"`         // "forgot_password" | "password_reset"
	UserID    uuid.UUID `json:"user_id" db:"user_id"`
	ExpiresAt time.Time `json:"expires_at" db:"expires_at"`
	CreatedAt time.Time `json:"created_at" db:"created_at"`
}
