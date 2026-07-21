package models

import (
	"time"

	"github.com/google/uuid"
)

type MediaType string

const (
	MediaVideo    MediaType = "video"
	MediaAudio    MediaType = "audio"
	MediaImage    MediaType = "image"
	MediaDocument MediaType = "document"
)

type MediaStatus string

const (
	StatusUploading  MediaStatus = "uploading"
	StatusProcessing MediaStatus = "processing"
	StatusReady      MediaStatus = "ready"
	StatusError      MediaStatus = "error"
)

type Media struct {
	ID          uuid.UUID   `json:"id" db:"id"`
	Title       string      `json:"title" db:"title"`
	Description string      `json:"description" db:"description"`
	Type        MediaType   `json:"type" db:"type"`
	Status      MediaStatus `json:"status" db:"status"`
	Size        int64       `json:"size" db:"size_bytes"`
	MimeType    string      `json:"mime_type" db:"mime_type"`
	OriginalURL string      `json:"original_url" db:"original_url"`
	HLSPath     string      `json:"hls_path,omitempty" db:"hls_path"`
	Thumbnail   string      `json:"thumbnail,omitempty" db:"thumbnail"`
	Duration    int         `json:"duration,omitempty" db:"duration_seconds"`
	OwnerID     uuid.UUID   `json:"owner_id" db:"owner_id"`
	ProjectID   *uuid.UUID  `json:"project_id,omitempty" db:"project_id"`
	CreatedAt   time.Time   `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time   `json:"updated_at" db:"updated_at"`
}

type UploadSession struct {
	ID             uuid.UUID `json:"id" db:"id"`
	MediaID        uuid.UUID `json:"media_id" db:"media_id"`
	FileName       string    `json:"file_name" db:"file_name"`
	TotalSize      int64     `json:"total_size" db:"total_size"`
	ChunkSize      int64     `json:"chunk_size" db:"chunk_size"`
	TotalChunks    int       `json:"total_chunks" db:"total_chunks"`
	ReceivedChunks []int     `json:"received_chunks" db:"received_chunks"`
	Status         string    `json:"status" db:"status"`
	CreatedAt      time.Time `json:"created_at" db:"created_at"`
}

type Project struct {
	ID          uuid.UUID `json:"id" db:"id"`
	Name        string    `json:"name" db:"name"`
	Description string    `json:"description" db:"description"`
	ClientID    uuid.UUID `json:"client_id" db:"client_id"`
	Active      bool      `json:"active" db:"active"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
}
