package services

import (
	"context"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
	"github.com/scom/media-delivery/pkg/errors"
)

type UserService struct {
	db *repository.UserRepo
}

func NewUserService(db *repository.UserRepo) *UserService {
	return &UserService{db}
}

func (s *UserService) Create(ctx context.Context, user *models.User) (*models.User, error) {
	return s.db.Create(ctx, user)
}

func (s *UserService) GetMany(ctx context.Context, role string, limit, page int) ([]*models.User, error) {
	offset := (page - 1) * limit

	users, err := s.db.GetMany(ctx, role, limit, offset)
	if err != nil {
		return nil, err
	}
	return users, nil
}

func (s *UserService) CreateProfile(ctx context.Context, profile *models.Profiles) (*models.Profiles, error) {
	user, err := s.db.GetByID(ctx, uuid.UUID(profile.UserID))

	if err != nil {
		return nil, errors.NewInternal("Erreur Interne du serveur", err)
	}

	if user == nil {
		return nil, errors.NewNotFound("Utilisateur non trouvé.")
	}

	newProfile, err := s.db.CreateProfile(ctx, profile)
	if err != nil {
		return nil, errors.NewInternal("Erreur Interne du serveur", err)
	}

	return newProfile, nil
}

func (s *UserService) GetByIdentifier(ctx context.Context, email, phoneNumber string) (*models.User, error) {
	var identifier string
	if email != "" {
		identifier = email
	} else {
		identifier = phoneNumber
	}
	return s.db.GetByIdentifier(ctx, identifier)
}

func (s *UserService) Delete(ctx context.Context, id uuid.UUID) error {
	user, err := s.db.GetByID(ctx, id)

	if err != nil {
		return err
	}

	if user != nil {
		return errors.NewNotFound("Utilisateur non trouvé")
	}

	if err := s.db.Delete(ctx, id); err != nil {
		return errors.NewInternal("Erreur interne du serveur.", err)
	}
	return nil
}

func (s *UserService) GetProfile(ctx context.Context, userID uuid.UUID) (*models.Profiles, error) {
	return s.db.GetProfile(ctx, userID)
}

func (s *UserService) GetUsersByRole(ctx context.Context, role models.Role, page, limit int) ([]*models.User, error) {
	offset := (page - 1) * limit

	users, err := s.db.GetManyByRole(ctx, role, limit, offset)

	if err != nil {
		return nil, err
	}
	return users, nil
}

func (s *UserService) CurrentUser(c *gin.Context) (*models.User, error) {
	userID, _ := c.Get("userID")
	userRole, _ := c.Get("userRole")
	userEmail, _ := c.Get("userEmail")
	userPhoneNumber, _ := c.Get("userPhoneNumber")
	userUUID, _ := uuid.Parse(userID.(string))
	ctx := c.Request.Context()

	profile, err := s.GetProfile(ctx, userUUID)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de récupération du profile", err)
	}
	user := &models.User{ID: userUUID, Role: models.Role(userRole.(string)), PhoneNumber: userPhoneNumber.(*string), Email: userEmail.(*string), Profile: profile}
	return user, nil
}
