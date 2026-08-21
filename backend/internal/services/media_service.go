package services

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/errors"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
)

type MediaService struct {
	db       *repository.MediaRepository
	minioSrv *MinIOService
	cfg      *config.Config
	ffmpeg   *FFmpegService
}

type ImportInput struct {
	Bucket      string
	Key         string     // devient OriginalURL
	ProjectID   *uuid.UUID // nullable — import possible sans projet
	Title       string
	Description string
	OwnerID     uuid.UUID
}

func NewMediaService(db *repository.MediaRepository, minio *MinIOService, cfg *config.Config, ffmpeg *FFmpegService) *MediaService {
	return &MediaService{db: db, minioSrv: minio, cfg: cfg, ffmpeg: ffmpeg}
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

func (s *MediaService) GetMedia(ctx context.Context, id uuid.UUID) (*models.Media, error) {
	return s.db.GetMediaByID(ctx, id)
}

func (s *MediaService) ListMedia(userID uuid.UUID, role string, page, limit int) ([]*models.Media, error) {
	offset := (page - 1) * limit
	return s.db.ListMedia(userID, role, limit, offset)
}

func (s *MediaService) GetDownloadURL(ctx context.Context, mediaID uuid.UUID, expiry time.Duration) (string, error) {
	media, err := s.db.GetMediaByID(ctx, mediaID)
	if err != nil {
		return "", errors.NewInternal("DB_ERROR", "Erreur interne du serveur.", err)
	}
	if media == nil {
		return "", errors.ErrMediaNotFound
	}

	objectName := filepath.Base(media.OriginalURL.String)
	return s.minioSrv.GetPresignedURL(ctx, objectName, media.Bucket, expiry)
}

func (s *MediaService) FindByObjectKey(ctx context.Context, bucket, key string) (*models.Media, error) {
	return s.db.FindByObjectKey(ctx, bucket, key)
}

func (s *MediaService) DeleteMedia(ctx context.Context, mediaID uuid.UUID) error {
	media, err := s.db.GetMediaByID(ctx, mediaID)
	if err != nil {
		return err
	}
	if media == nil {
		return fmt.Errorf("média non trouvé")
	}

	// Supprimer de MinIO
	if media.OriginalURL.String != "" {
		objectName := filepath.Base(media.OriginalURL.String)
		s.minioSrv.DeleteObject(ctx, objectName)
	}

	return s.db.DeleteMedia(mediaID)
}

func (s *MediaService) UpdateMediaAfterUpload(mediaID uuid.UUID, originalURL string, size int64, mimeType string) error {
	return s.db.UpdateMediaStatus(mediaID, models.StatusReady, "", originalURL)
}

// UpdateMediaStatus delegates status updates to the repository layer.
func (s *MediaService) UpdateMediaStatus(mediaID uuid.UUID, status models.MediaStatus, hlsPath, originalURL string) error {
	return s.db.UpdateMediaStatus(mediaID, status, hlsPath, originalURL)
}

func (s *MediaService) ImportFromObject(ctx context.Context, in ImportInput) (*models.Media, error) {
	stat, err := s.minioSrv.StatObject(ctx, in.Bucket, in.Key)
	if err != nil {
		return nil, errors.NewNotFound("OBJECT_NOT_FOUND", "Fichier introuvable dans MinIO.")
	}

	mediaType := resolveMediaType(stat.ContentType) // video/image/document/...
	status := models.StatusReady
	if mediaType == models.MediaVideo {
		status = models.StatusProcessing
	}

	media := &models.Media{
		ID:          uuid.New(),
		Title:       in.Title,
		Description: in.Description,
		Type:        mediaType,
		Status:      status,
		Bucket:      in.Bucket,
		Size:        stat.Size,
		MimeType:    stat.ContentType,
		OriginalURL: pgtype.Text{String: in.Key, Valid: true},
		OwnerID:     in.OwnerID,
		ProjectID:   in.ProjectID,
		CreatedAt:   time.Now(),
		UpdatedAt:   time.Now(),
	}

	if err := s.db.CreateComplete(ctx, media); err != nil {
		return nil, errors.NewInternal("DB_ERROR", "Erreur import média.", err)
	}
	if status == models.StatusProcessing {
		go s.transcodeAsync(media.ID, in.Bucket, in.Key)
	}

	return media, nil
}

func (s *MediaService) transcodeAsync(mediaID uuid.UUID, bucket, key string) {
	ctx := context.Background()
	localPath, err := s.minioSrv.DownloadToTemp(ctx, bucket, key)
	if err != nil {
		s.UpdateMediaStatus(mediaID, models.StatusError, "", "")
		return
	}
	defer os.Remove(localPath)
	s.ffmpeg.GenerateHLS(ctx, mediaID, localPath)
}

func resolveMediaType(mime string) models.MediaType {
	switch {
	case strings.HasPrefix(mime, "video/"):
		return models.MediaVideo
	case strings.HasPrefix(mime, "image/"):
		return models.MediaImage
	case mime == "application/pdf":
		return models.MediaDocument
	default:
		return models.MediaOther
	}
}
