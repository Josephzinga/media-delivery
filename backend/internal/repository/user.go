package services

import (
	"database/sql"

	"github.com/scom/media-delivery/internal/models"
)

type UserService struct {
	DB *sql.DB
}

func (p *UserService) GetUserByIndentifier(identifier string) (*models.User, error) {
	user := &models.User{}
	query := `SELECT id, email, phone_number, password, full_name, role, active
			  FROM users WHERE phone_umber = $1 OR email = $2 OR full_name = $3`
	err := p.DB.QueryRow(query, identifier, identifier, identifier).Scan(
		&user.ID,
		&user.Email,
		&user.PoneNumber,
		&user.Password,
		&user.FullName,
		&user.Role,
		&user.Active,
	)

	if err == sql.ErrNoRows {
		return nil, nil
	}
	return user, err
}
