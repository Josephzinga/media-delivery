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
	Name        string    `json:"name" bindig:"required"`
	Description string    `json:"description" binding:"required"`
	ClientID    uuid.UUID `json:"client_id" binding:"required"`
}

func NewProjectService(proejctRepo *repository.ProjectRepository, userRepo *repository.UserRepo) *ProjectService {
	return &ProjectService{projectRepo: proejctRepo, userRepo: userRepo}
}

func (s *ProjectService) Create(ctx context.Context, data *CreateProjectReq) (*models.Project, error) {

	client, err := s.userRepo.GetByID(ctx, data.ClientID)
	if err != nil {
		return nil, errors.NewInternal("Echec de vérfification du client.", err)
	}

	if client == nil {
		return nil, errors.NewNotFound("Client non trouvé.")
	}

	project, err := s.projectRepo.GetByName(ctx, data.Name)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de la vérification du projet.", err)
	}

	if project != nil {
		return nil, errors.NewConflict("Un projet avec le même nom existe déjà.")
	}

	newProject, createError := s.projectRepo.CreateProject(data.Name, data.Description, data.ClientID, true)
	if createError != nil {
		return nil , errors.NewInternal("Erreur lors de la création du projet.", err)
	}
	return newProject, nil
}

func (s *ProjectService) GetMany(page, limit int, userID string) ([]*models.Project, error) {
	offset := (page - 1) * limit
	projects, err := s.projectRepo.GetProjects(page, offset)
	if err != nil {
		return nil, err
	}
	return projects, nil

}
