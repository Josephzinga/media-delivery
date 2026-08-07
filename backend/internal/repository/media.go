package repository

import (
	"context"
	"database/sql"
	"log"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/scom/media-delivery/internal/models"
)

type MediaRepository struct {
	db *pgxpool.Pool
}

func NewMediaRespository(db *pgxpool.Pool) *MediaRepository {
	return &MediaRepository{db}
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

func (p *MediaRepository) GetMediaByID(id string) (*models.Media, error) {
	media := &models.Media{}
	query := `SELECT id, title, description, type, status, size_bytes, mime_type, 
			  original_url, hls_path, thumbnail, duration_seconds, owner_id, project_id, created_at, updated_at
			  FROM media WHERE id = $1`
	err := p.db.QueryRow(context.Background(), query, id).Scan(
		&media.ID,
		&media.Title,
		&media.Description,
		&media.Type,
		&media.Status,
		&media.Size,
		&media.MimeType,
		&media.OriginalURL,
		&media.HLSPath,
		&media.Thumbnail,
		&media.Duration,
		&media.OwnerID,
		&media.ProjectID,
		&media.CreatedAt,
		&media.UpdatedAt,
	)
	log.Println(err)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return media, err
}

func (r *MediaRepository) ListMedia(userID string, role string, limit, offset int) ([]*models.Media, error) {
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

func (p *MediaRepository) UpdateMediaStatus(id string, status models.MediaStatus, hlsPath, originalURL string) error {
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

func (p *MediaRepository) DeleteMedia(id string) error {
	query := `DELETE FROM media WHERE id = $1`
	_, err := p.db.Exec(context.Background(), query, id)
	return err
}
