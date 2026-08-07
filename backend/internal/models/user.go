package models

import (
	"net/url"
	"time"

	"github.com/google/uuid"
)

type Role string

const (
	RoleAdmin  Role = "admin"
	RoleStaff  Role = "staff"
	RoleClient Role = "client"
)

type Profiles struct {
	ID        uuid.UUID      `json:"id" db:"id"`
	UserID    uuid.UUID      `json:"user_id" db:"user_id"`
	FirstName string         `json:"first_name" db:"first_name"`
	LastName  string         `json:"last_name" db:"last_name"`
	Address   *string         `json:"address" db:"address"`
	Bio       *string `json:"bio" db:"bio"`
	AvatarUrl url.URL        `json:"avatar_url" db:"avatar_url"`
	CreatedAt time.Time      `json:"created_at" db:"created_at"`
	UpdatedAt time.Time      `json:"updated_at" db:"updated_at"`
}

type User struct {
	ID          uuid.UUID `json:"id" db:"id"`
	Profile     *Profiles `json:"profiles,omitempty" db:"-"`
	Email       *string   `json:"email" db:"email"`
	Password    string    `json:"-" db:"password"`
	PhoneNumber *string   `json:"phone_number" db:"phone_number"`
	FullName    string    `json:"full_name" db:"full_name"`
	Role        Role      `json:"role" db:"role"`
	Active      bool      `json:"active" db:"active"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" db:"updated_at"`
}
