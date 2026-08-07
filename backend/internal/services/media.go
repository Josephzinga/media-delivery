package services

import (
	"context"
	"fmt"
	"path/filepath"
	"time"

	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
	"github.com/scom/media-delivery/internal/errors"
)

type MediaService struct {
	db    *repository.MediaRepository
	minio *MinIOService
	cfg   *config.Config
}

func NewMediaService(db *repository.MediaRepository, minio *MinIOService, cfg *config.Config) *MediaService {
	return &MediaService{db: db, minio: minio, cfg: cfg}
}

func (s *MediaService) Create(title, description string, mediaType models.MediaType, ownerID uuid.UUID, projectID *uuid.UUID) (*models.Media, error) {
	media := &models.Media{
		ID:          uuid.New(),
		Title:       title,
		Description: description,
		Type:        mediaType,
		Status:      models.StatusUploading,
		OwnerID:     ownerID,
		ProjectID:   projectID,
	}

	if err := s.db.CreateMedia(media); err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur interne du serveur.", err)
	}

	return media, nil
}

func (s *MediaService) GetMedia(id string) (*models.Media, error) {
	return s.db.GetMediaByID(id)
}

func (s *MediaService) ListMedia(userID string, role string, page, limit int) ([]*models.Media, error) {
	offset := (page - 1) * limit
	return s.db.ListMedia(userID, role, limit, offset)
}

func (s *MediaService) GetDownloadURL(ctx context.Context, mediaID string, expiry time.Duration) (string, error) {
	media, err := s.db.GetMediaByID(mediaID)
	if err != nil {
		return "", errors.NewInternal("DB_ERROR", "Erreur interne du serveur.", err)
	}
	if media == nil {
		return "", errors.ErrMediaNotFound
	}

	objectName := filepath.Base(media.OriginalURL.String)
	return s.minio.GetPresignedURL(ctx, objectName, expiry)
}

func (s *MediaService) DeleteMedia(ctx context.Context, mediaID string) error {
	media, err := s.db.GetMediaByID(mediaID)
	if err != nil {
		return err
	}
	if media == nil {
		return fmt.Errorf("média non trouvé")
	}

	// Supprimer de MinIO
	if media.OriginalURL.String != "" {
		objectName := filepath.Base(media.OriginalURL.String)
		s.minio.DeleteObject(ctx, objectName)
	}

	return s.db.DeleteMedia(mediaID)
}

func (s *MediaService) UpdateMediaAfterUpload(mediaID, originalURL string, size int64, mimeType string) error {
	return s.db.UpdateMediaStatus(mediaID, models.StatusReady, "", originalURL)
}

// UpdateMediaStatus delegates status updates to the repository layer.
func (s *MediaService) UpdateMediaStatus(mediaID string, status models.MediaStatus, hlsPath, originalURL string) error {
	return s.db.UpdateMediaStatus(mediaID, status, hlsPath, originalURL)
}
