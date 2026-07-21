package repository

import (
	"database/sql"
	"fmt"
	"log"

	_ "github.com/jackc/pgx/v5/stdlib"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/models"
)

type PostgresDB struct {
	DB   *sql.DB
	user *UserRepository
}

func NewPostgres(cfg config.DatabaseConfig) *PostgresDB {
	dsn := fmt.Sprintf("host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		cfg.Host, cfg.Port, cfg.User, cfg.Password, cfg.DBName, cfg.SSLMode)
	db, err := sql.Open("pgx", dsn)
	if err != nil {
		log.Fatalf("Erreur connexion PostgreSQL: %v", err)
	}

	if err := db.Ping(); err != nil {
		log.Fatalf("PostgreSQL non accessible: %v", err)
	}

	db.SetMaxOpenConns(25)
	db.SetMaxIdleConns(10)

	log.Println("✅ PostgreSQL connecté")
	return &PostgresDB{DB: db}
}

func (p *PostgresDB) InitSchema() error {
	schema := `
	CREATE TABLE IF NOT EXISTS users (
		id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		email VARCHAR(255) UNIQUE,
		password VARCHAR(255) NOT NULL,
		phone_number VARCHAR(20) UNIQUE,
		full_name VARCHAR(255) NOT NULL,
		role VARCHAR(50) NOT NULL DEFAULT 'client',
		active BOOLEAN DEFAULT true,
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		profile_id UUID UNIQUE REFERENCES profile(id)
	);

	CREATE TABLE IF NOT EXISTS profile (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		last_name VARCHAR(255) NOT NULL,
		first_name VARCHAR(255) NOT NULL,
		avatar_url TEXT,
		user_id UUID REFERENCES users(id),
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS projects (
		id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		name VARCHAR(255) NOT NULL,
		description TEXT,
		client_id UUID REFERENCES users(id),
		active BOOLEAN DEFAULT true,
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS media (
		id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		title VARCHAR(255) NOT NULL,
		description TEXT,
		type VARCHAR(50) NOT NULL,
		status VARCHAR(50) DEFAULT 'uploading',
		size_bytes BIGINT DEFAULT 0,
		mime_type VARCHAR(100),
		original_url TEXT,
		hls_path TEXT,
		thumbnail TEXT,
		duration_seconds INT,
		owner_id UUID REFERENCES users(id),
		project_id UUID REFERENCES projects(id),
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
		updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE TABLE IF NOT EXISTS upload_sessions (
		id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
		media_id UUID REFERENCES media(id),
		file_name VARCHAR(255) NOT NULL,
		total_size BIGINT NOT NULL,
		chunk_size BIGINT NOT NULL,
		total_chunks INT NOT NULL,
		received_chunks INT[] DEFAULT '{}',
		status VARCHAR(50) DEFAULT 'pending',
		created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
	);

	CREATE INDEX IF NOT EXISTS idx_media_owner ON media(owner_id);
	CREATE INDEX IF NOT EXISTS idx_media_project ON media(project_id);
	CREATE INDEX IF NOT EXISTS idx_media_status ON media(status);
	`
	_, err := p.DB.Exec(schema)
	return err
}

func (p *PostgresDB) CreateUser(user *models.User) error {
	query := `INSERT INTO users (id, email, password, full_name, role, active) 
			  VALUES ($1, $2, $3, $4, $5, $6)`
	_, err := p.DB.Exec(
		query,
		user.ID,
		user.Email,
		user.Password,
		user.FullName,
		user.Role,
		user.Active,
	)
	return err
}

func (p *PostgresDB) CreateProfile(profile *models.Profile) error {
	query := `INSERT INTO profile (id, user_id, first_name, last_name, avatar_url, address)
	          VALUES ($1, $2, $3, $4, $5, $6)`
	_, err := p.DB.Exec(
		query,
		profile.ID,
		profile.UserID,
		profile.FirstName,
		profile.LastName,
		profile.AvatarUrl,
		profile.Address,
	)
	return err
}

func (p *PostgresDB) GetUserByEmail(email string) (*models.User, error) {
	user := &models.User{}
	query := `SELECT id, email, password_hash, name, role, active, created_at, updated_at 
			  FROM users WHERE email = $1`
	err := p.DB.QueryRow(query, email).Scan(
		&user.ID, &user.Email, &user.Password, &user.FullName, &user.Role,
		&user.Active, &user.CreatedAt, &user.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return user, err
}

func (p *PostgresDB) GetUserByID(id string) (*models.User, error) {
	user := &models.User{}
	query := `SELECT id, email, password, full_name, role, active, created_at, updated_at 
			  FROM users WHERE id = $1`
	err := p.DB.QueryRow(query, id).Scan(
		&user.ID, &user.Email, &user.Password, &user.FullName, &user.Role,
		&user.Active, &user.CreatedAt, &user.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return user, err
}

func (p *PostgresDB) CreateMedia(media *models.Media) error {
	query := `INSERT INTO media (id, title, description, type, status, size_bytes, mime_type, owner_id, project_id)
			  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`
	_, err := p.DB.Exec(query, media.ID, media.Title, media.Description, media.Type,
		media.Status, media.Size, media.MimeType, media.OwnerID, media.ProjectID)
	return err
}

func (p *PostgresDB) GetMediaByID(id string) (*models.Media, error) {
	media := &models.Media{}
	query := `SELECT id, title, description, type, status, size_bytes, mime_type, 
			  original_url, hls_path, thumbnail, duration_seconds, owner_id, project_id, created_at, updated_at
			  FROM media WHERE id = $1`
	err := p.DB.QueryRow(query, id).Scan(
		&media.ID, &media.Title, &media.Description, &media.Type, &media.Status,
		&media.Size, &media.MimeType, &media.OriginalURL, &media.HLSPath,
		&media.Thumbnail, &media.Duration, &media.OwnerID, &media.ProjectID,
		&media.CreatedAt, &media.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return media, err
}

func (p *PostgresDB) ListMedia(userID string, role string, limit, offset int) ([]*models.Media, error) {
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

	rows, err := p.DB.Query(query, args...)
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

func (p *PostgresDB) UpdateMediaStatus(id string, status models.MediaStatus, hlsPath, originalURL string) error {
	query := `UPDATE media SET status = $1, hls_path = $2, original_url = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4`
	_, err := p.DB.Exec(query, status, hlsPath, originalURL, id)
	return err
}

func (p *PostgresDB) DeleteMedia(id string) error {
	_, err := p.DB.Exec("DELETE FROM media WHERE id = $1", id)
	return err
}
