package models

import (
	"time"

	"github.com/google/uuid"
)

type Project struct {
	ID          uuid.UUID     `json:"id" db:"id"`
	Name        string        `json:"name" db:"name"`
	Description string        `json:"description" db:"description"`
	ClientID    uuid.NullUUID `json:"client_id" db:"client_id"`
	Active      bool          `json:"active" db:"active"`
	CreatedAt   time.Time     `json:"created_at" db:"created_at"`
}
