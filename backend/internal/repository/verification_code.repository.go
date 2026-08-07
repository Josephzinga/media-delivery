package repository

import (
	"context"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/scom/media-delivery/internal/models"
)

type VerificationCodeRepository interface {
	Create(ctx context.Context, code *models.VerificationCode) error
	GetByID(ctx context.Context, id uuid.UUID) (*models.VerificationCode, error)
	GetByUserAndType(ctx context.Context, userID uuid.UUID, codeType string) (*models.VerificationCode, error)
	MarkUsed(ctx context.Context, id uuid.UUID) error
	IncrementAttempts(ctx context.Context, id uuid.UUID) (int, error)
	InvalidateUnusedByUserAndType(ctx context.Context, userID uuid.UUID, codeType string) error
	DeleteExpired(ctx context.Context) error
}

type verificationCodeRepo struct {
	db *pgxpool.Pool
}

func NewVerificationCodeRepository(db *pgxpool.Pool) VerificationCodeRepository {
	return &verificationCodeRepo{db: db}
}

func (r *verificationCodeRepo) Create(ctx context.Context, code *models.VerificationCode) error {
	q := `INSERT INTO verification_code (id, code, used, attempts, method, type, user_id, expires_at, created_at)
		  VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`
	_, err := r.db.Exec(ctx, q,
		code.ID, code.Code, code.Used, code.Attempts,
		code.Method, code.Type, code.UserID, code.ExpiresAt, code.CreatedAt,
	)
	return err
}

func (r *verificationCodeRepo) GetByID(ctx context.Context, id uuid.UUID) (*models.VerificationCode, error) {
	q := `SELECT id, code, used, attempts, method, type, user_id, expires_at, created_at FROM verification_code WHERE id = $1`
	row := r.db.QueryRow(ctx, q, id)
	var vc models.VerificationCode
	err := row.Scan(&vc.ID, &vc.Code, &vc.Used, &vc.Attempts, &vc.Method, &vc.Type, &vc.UserID, &vc.ExpiresAt, &vc.CreatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &vc, nil
}

func (r *verificationCodeRepo) GetByUserAndType(ctx context.Context, userID uuid.UUID, codeType string) (*models.VerificationCode, error) {
	q := `SELECT id, code, used, attempts, method, type, user_id, expires_at, created_at
		  FROM verification_code WHERE user_id = $1 AND type = $2 AND used = false
		  ORDER BY created_at DESC LIMIT 1`
	row := r.db.QueryRow(ctx, q, userID, codeType)
	var vc models.VerificationCode
	err := row.Scan(&vc.ID, &vc.Code, &vc.Used, &vc.Attempts, &vc.Method, &vc.Type, &vc.UserID, &vc.ExpiresAt, &vc.CreatedAt)
	if err != nil {
		if err == pgx.ErrNoRows {
			return nil, nil
		}
		return nil, err
	}
	return &vc, nil
}

func (r *verificationCodeRepo) MarkUsed(ctx context.Context, id uuid.UUID) error {
	q := `UPDATE verification_code SET used = true WHERE id = $1`
	_, err := r.db.Exec(ctx, q, id)
	return err
}

// IncrementAttempts incrémente le compteur et retourne le nouveau nombre de tentatives.
func (r *verificationCodeRepo) IncrementAttempts(ctx context.Context, id uuid.UUID) (int, error) {
	q := `UPDATE verification_code SET attempts = attempts + 1 WHERE id = $1 RETURNING attempts`
	var attempts int
	err := r.db.QueryRow(ctx, q, id).Scan(&attempts)
	return attempts, err
}

func (r *verificationCodeRepo) InvalidateUnusedByUserAndType(ctx context.Context, userID uuid.UUID, codeType string) error {
	q := `UPDATE verification_code SET used = true WHERE user_id = $1 AND type = $2 AND used = false`
	_, err := r.db.Exec(ctx, q, userID, codeType)
	return err
}

func (r *verificationCodeRepo) DeleteExpired(ctx context.Context) error {
	q := `DELETE FROM verification_code WHERE expires_at < NOW()`
	_, err := r.db.Exec(ctx, q)
	return err
}

var _ VerificationCodeRepository = (*verificationCodeRepo)(nil)
