package services

import (
	"context"

	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
	"github.com/scom/media-delivery/pkg/errors"
)

type ProjectService struct {
	projectRepo *repository.ProjectRepository
	userRepo    *repository.UserRepo
}

type CreateProjectReq struct {
	Name        string     `json:"name" binding:"required"`
	Description string     `json:"description"`
	ClientID    *uuid.UUID `json:"client_id"`
}

func NewProjectService(projectRepo *repository.ProjectRepository, userRepo *repository.UserRepo) *ProjectService {
	return &ProjectService{projectRepo: projectRepo, userRepo: userRepo}
}

func (s *ProjectService) Create(ctx context.Context, data *CreateProjectReq) (*models.Project, error) {
	if data.ClientID != nil {
		if client, err := s.userRepo.GetByID(ctx, *data.ClientID); err != nil {
			return nil, errors.NewInternal("Échec de verification du client.", err)
		} else if client == nil {
			return nil, errors.NewNotFound("Client non trouvé.")
		}

	}
	project, err := s.projectRepo.GetByName(ctx, data.Name)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de la vérification du projet.", err)
	}
	if project != nil {
		return nil, errors.NewConflict("Un projet avec le même nom existe déjà.")
	}

	newProject, createError := s.projectRepo.Create(uuid.New(), data.Name, data.Description, data.ClientID, true)
	if createError != nil {
		return nil, errors.NewInternal("Erreur lors de la création du projet.", err)
	}
	return newProject, nil
}

func (s *ProjectService) GetMany(ctx context.Context, page, limit int, search string) ([]*models.Project, error) {
	offset := (page - 1) * limit
	projects, err := s.projectRepo.GetProjects(ctx, limit, offset, search)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de la récupération des données.", err)
	}

	return projects, nil

}
