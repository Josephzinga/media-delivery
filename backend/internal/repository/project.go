package repository

import (
	"context"
	"errors"
	"log"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/scom/media-delivery/internal/models"
)

type ProjectRepository struct {
	db *pgxpool.Pool
}

func NewProjectRepository(db *pgxpool.Pool) *ProjectRepository {
	return &ProjectRepository{db}
}

func (r *ProjectRepository) Create(id uuid.UUID, name, description string, clientId *uuid.UUID,
	active bool) (*models.Project, error) {
	query := `INSERT INTO projects (id, name, description, client_id, active, created_at)
              VALUES ($1, $2, $3, $4, $5, $6)
              RETURNING id, name, description, client_id, active, created_at`
	newProject := &models.Project{}

	err := r.db.QueryRow(
		context.Background(),
		query,
		id,
		name,
		description,
		clientId,
		active,
		time.Now(),
	).Scan(
		&newProject.ID,
		&newProject.Name,
		&newProject.Description,
		&newProject.ClientID,
		&newProject.Active,
		&newProject.CreatedAt,
	)

	if err != nil {
		log.Println(err)
		return nil, err
	}
	return newProject, nil
}

func (r *ProjectRepository) GetProjects(limit, offset int) ([]*models.Project, error) {
	query := `SELECT id, name, description, client_id, active, created_at
	          FROM projects 
	          ORDER BY created_at
	          OFFSET $1 LIMIT $2`
	rows, err := r.db.Query(context.Background(), query, offset, limit)
	if err != nil {
		return nil, err
	}

	var projects []*models.Project

	for rows.Next() {
		p := &models.Project{}
		err := rows.Scan(
			&p.ID,
			&p.Name,
			&p.Description,
			&p.ClientID,
			&p.Active,
			&p.CreatedAt,
		)

		if err != nil {
			continue
		}
		projects = append(projects, p)
	}
	return projects, nil

}

func (r *ProjectRepository) GetByName(ctx context.Context, name string) (*models.Project, error) {
	query := `SELECT id, name, description, client_id, active, created_at
	          FROM projects 
	          WHERE name = $1`
	row := r.db.QueryRow(ctx, query, name)

	project := &models.Project{}
	err := row.Scan(
		&project.ID,
		&project.Name,
		&project.Description,
		&project.ClientID,
		&project.Active,
		&project.CreatedAt,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return project, nil
}
