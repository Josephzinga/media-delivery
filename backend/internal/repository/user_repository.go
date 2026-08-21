package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/scom/media-delivery/internal/models"
)

type UserRepo struct {
	db *pgxpool.Pool
}

func NewUserRepository(pool *pgxpool.Pool) *UserRepo {
	return &UserRepo{pool}
}

type UserRepository interface {
	GetByID(ctx context.Context, id uuid.UUID) (*models.User, error)
	GetByEmail(ctx context.Context, email string) (*models.User, error)
	GetByPhoneNumber(ctx context.Context, phone string) (*models.User, error)
	GetByFullName(ctx context.Context, fullName string) (*models.User, error)
	GetByIdentifier(ctx context.Context, identifier string) (*models.User, error)
	GetProfile(ctx context.Context, userID uuid.UUID) (*models.Profiles, error)
	Delete(ctx context.Context, id uuid.UUID) error
	UpdatePassword(ctx context.Context, userID uuid.UUID, hashedPassword string) error
	Create(ctx context.Context, user *models.User) (*models.User, error)
	CreateProfile(ctx context.Context, profiles *models.Profiles) (*models.Profiles, error)
	GetManyByRole(ctx context.Context, role models.Role, limit, offset int) ([]*models.User, error)
}

func (r *UserRepo) scanUser(row pgx.Row) (*models.User, error) {
	var u models.User
	err := row.Scan(
		&u.ID, &u.Email, &u.PhoneNumber, &u.FullName, &u.Role, &u.Active, &u.Password, &u.CreatedAt, &u.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &u, nil
}

func (r UserRepo) scanProfile(row pgx.Row) (*models.Profiles, error) {
	var p models.Profiles

	err := row.Scan(
		&p.ID,
		&p.UserID,
		&p.FirstName,
		&p.LastName,
		&p.Address,
		&p.AvatarUrl,
		&p.CreatedAt,
		&p.UpdatedAt,
	)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &p, nil
}

func (r *UserRepo) scanUsers(rows pgx.Rows) ([]*models.User, error) {
	var users []*models.User

	for rows.Next() {
		u := models.User{}
		err := rows.Scan(
			&u.ID, &u.Email, &u.PhoneNumber, &u.FullName, &u.Role, &u.Active, &u.Password, &u.CreatedAt, &u.UpdatedAt,
		)

		if err != nil {
			continue
		}
		users = append(users, &u)
	}

	return users, nil
}

func (r *UserRepo) GetByID(ctx context.Context, id uuid.UUID) (*models.User, error) {
	q := `SELECT id, email, phone_number, full_name, role, active, password, created_at, updated_at FROM users WHERE id = $1`
	return r.scanUser(r.db.QueryRow(ctx, q, id))
}

func (r *UserRepo) GetByEmail(ctx context.Context, email string) (*models.User, error) {
	q := `SELECT id, email, phone_number, full_name, role, active, password, created_at, updated_at FROM users WHERE email = $1`
	return r.scanUser(r.db.QueryRow(ctx, q, email))
}

func (r *UserRepo) GetByPhoneNumber(ctx context.Context, phone string) (*models.User, error) {
	q := `SELECT id, email, phone_number, full_name, role, active, password, created_at, updated_at FROM users WHERE phone_number = $1`
	return r.scanUser(r.db.QueryRow(ctx, q, phone))
}

func (r *UserRepo) GetByFullName(ctx context.Context, fullName string) (*models.User, error) {
	q := `SELECT id, email, phone_number, full_name, role, active, password, created_at, updated_at FROM users WHERE full_name = $1`
	return r.scanUser(r.db.QueryRow(ctx, q, fullName))
}

func (r *UserRepo) GetByIdentifier(ctx context.Context, identifier string) (*models.User, error) {
	if u, err := r.GetByEmail(ctx, identifier); err != nil || u != nil {
		return u, err
	}
	if u, err := r.GetByPhoneNumber(ctx, identifier); err != nil || u != nil {
		return u, err
	}
	return r.GetByFullName(ctx, identifier)
}

func (r *UserRepo) UpdatePassword(ctx context.Context, userID uuid.UUID, hashedPassword string) error {
	q := `UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2`
	_, err := r.db.Exec(ctx, q, hashedPassword, userID)
	return err
}

func (r *UserRepo) Create(ctx context.Context, user *models.User) (*models.User, error) {
	query := `INSERT INTO users (id, email, phone_number, password, full_name, role, active, created_at, updated_at) 
			  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
			  RETURNING id, email, phone_number,full_name, role, active , password, created_at, updated_at`

	return r.scanUser(r.db.QueryRow(
		ctx, query, user.ID, user.Email, user.PhoneNumber, user.Password, user.FullName, user.Role, user.Active, user.CreatedAt, user.UpdatedAt,
	))
}

func (r *UserRepo) CreateProfile(ctx context.Context, profile *models.Profiles) (*models.Profiles, error) {
	query := `INSERT INTO profiles (id, user_id, first_name, last_name, address, avatar_url)
	          VALUES ($1, $2, $3, $4, $5, $6)
	          RETURNING id, user_id, first_name, last_name, address, avatar_url, created_at, updated_at`

	return r.scanProfile(r.db.QueryRow(
		ctx,
		query,
		profile.ID,
		profile.UserID,
		profile.FirstName,
		profile.LastName,
		profile.Address,
		profile.AvatarUrl.Opaque,
	))
}

func (r *UserRepo) GetProfile(ctx context.Context, userID uuid.UUID) (*models.Profiles, error) {
	query := `SELECT id, user_id, first_name, last_name, address, avatar_url, created_at, updated_at
	          FROM profiles where user_id = $1`
	return r.scanProfile(r.db.QueryRow(ctx, query, userID))
}

func (r *UserRepo) Delete(ctx context.Context, id uuid.UUID) error {
	query := `DELETE FROM users WHERE id = $1`
	_, err := r.db.Exec(ctx, query, id)
	return err
}

func (r *UserRepo) GetManyByRole(ctx context.Context, role models.Role, limit, offset int) ([]*models.User, error) {
	query := `SELECT id, email, phone_number, full_name, role, active,password, created_at, updated_at
             FROM users WHERE role = $1 ORDER BY full_name  LIMIT $2 OFFSET $3`
	rows, err := r.db.Query(ctx, query, role, limit, offset)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	return r.scanUsers(rows)
}

func (r *UserRepo) GetMany(ctx context.Context, role string, limit, offset int) ([]*models.User, error) {
	query := `SELECT id, email, phone_number, full_name, role, active, password, created_at, updated_at
             FROM users WHERE role = $1 ORDER BY full_name  LIMIT $2 OFFSET $3`
	rows, err := r.db.Query(ctx, query, role, limit, offset)
	if err != nil {
		return nil, err
	}

	defer rows.Close()

	return r.scanUsers(rows)
}

var _ UserRepository = (*UserRepo)(nil)
