package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/scom/media-delivery/internal/models"
)

type MediaRepository struct {
	db *pgxpool.Pool
}

func NewMediaRepository(db *pgxpool.Pool) *MediaRepository {
	return &MediaRepository{db}
}

func (r *MediaRepository) scanMedia(row pgx.Row) (*models.Media, error) {
	var m models.Media
	err := row.Scan(
		&m.ID,
		&m.Title,
		&m.Description,
		&m.MimeType,
		&m.Status,
		&m.Bucket,
		&m.Size,
		&m.HLSPath,
		&m.Thumbnail,
		&m.Duration,
		&m.Type,
		&m.OriginalURL,
		&m.OwnerID,
		&m.ProjectID,
		&m.CreatedAt,
		&m.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &m, nil
}

func (p *MediaRepository) CreateMedia(media *models.Media) error {
	query := `INSERT INTO media (id, title, description, type, status, size_bytes, mime_type, owner_id, project_id)
			  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`
	_, err := p.db.Exec(
		context.Background(),
		query,
		media.ID,
		media.Title,
		media.Description,
		media.Type,
		media.Status,
		media.Size,
		media.MimeType,
		media.OwnerID,
		media.ProjectID,
	)
	return err
}

func (r *MediaRepository) CreateComplete(ctx context.Context, media *models.Media) error {
	query := `
		INSERT INTO media (id, title, description, type, status, bucket, size_bytes, mime_type, original_url, owner_id, project_id, created_at, updated_at)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`

	_, err := r.db.Exec(ctx, query,
		media.ID, media.Title, media.Description, media.Type, media.Status,
		media.Bucket, media.Size, media.MimeType, media.OriginalURL,
		media.OwnerID, media.ProjectID, media.CreatedAt, media.UpdatedAt,
	)
	return err
}

func (r *MediaRepository) FindByObjectKey(ctx context.Context, bucket, key string) (*models.Media, error) {
	query := `SELECT id , title, description, mime_type, status, bucket, size_bytes, 
	hls_path, thumbnail, duration_seconds, type, original_url, owner_id, project_id,  created_at, updated_at
	FROM media WHERE bucket = $1 AND original_url = $2 LIMIT 1`
	return r.scanMedia(r.db.QueryRow(ctx, query, bucket, key))
}

func (r *MediaRepository) GetMediaByID(ctx context.Context, id uuid.UUID) (*models.Media, error) {
	query := `SELECT id , title, description, mime_type, status, bucket, size_bytes, 
	        hls_path, thumbnail, duration_seconds, type, original_url, owner_id, project_id,  created_at, updated_at
			FROM media WHERE id = $1`
	return r.scanMedia(r.db.QueryRow(ctx, query, id))
}

func (r *MediaRepository) ListMedia(userID uuid.UUID, role string, limit, offset int) ([]*models.Media, error) {
	var query string
	var args []interface{}

	if role == "admin" || role == "staff" {
		query = `SELECT id, title, description, type, status, size_bytes, mime_type, 
				 original_url, hls_path, thumbnail, duration_seconds, owner_id, project_id, created_at, updated_at
				 FROM media ORDER BY created_at DESC LIMIT $1 OFFSET $2`
		args = []interface{}{limit, offset}
	} else {
		query = `SELECT id, title, description, type, status, size_bytes, mime_type, 
				 original_url, hls_path, thumbnail, duration_seconds, owner_id, project_id, created_at, updated_at
				 FROM media WHERE owner_id = $1 OR project_id IN (
				 	SELECT id FROM projects WHERE client_id = $1
				 ) ORDER BY created_at DESC LIMIT $2 OFFSET $3`
		args = []interface{}{userID, limit, offset}
	}

	rows, err := r.db.Query(context.Background(), query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var medias []*models.Media
	for rows.Next() {
		m := &models.Media{}
		err := rows.Scan(
			&m.ID, &m.Title, &m.Description, &m.Type, &m.Status,
			&m.Size, &m.MimeType, &m.OriginalURL, &m.HLSPath,
			&m.Thumbnail, &m.Duration, &m.OwnerID, &m.ProjectID,
			&m.CreatedAt, &m.UpdatedAt,
		)
		if err != nil {
			continue
		}
		medias = append(medias, m)
	}
	return medias, nil
}

func (p *MediaRepository) UpdateMediaStatus(id uuid.UUID, status models.MediaStatus, hlsPath, originalURL string) error {
	query := `UPDATE media SET status = $1, hls_path = $2, original_url = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4`
	_, err := p.db.Exec(context.Background(),
		query,
		status,
		hlsPath,
		originalURL,
		id,
	)
	return err
}

func (p *MediaRepository) DeleteMedia(id uuid.UUID) error {
	query := `DELETE FROM media WHERE id = $1`
	_, err := p.db.Exec(context.Background(), query, id)
	return err
}
