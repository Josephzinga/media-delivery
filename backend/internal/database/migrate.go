package database

import (
	"fmt"
	"log"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/pgx/v5"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	"github.com/scom/media-delivery/internal/config"
)

// RunMigrations execute les migrations SQL vers le haut (up)
func RunMigrations(cfg config.DatabaseConfig) error {
	dsn := fmt.Sprintf("pgx5://%s:%s@%s:%s/%s?sslmode=%s",
		cfg.User, cfg.Password, cfg.Host, cfg.Port, cfg.DBName, cfg.SSLMode)

	m, err := migrate.New(
		"file://migrations", // chemin vers les fichiers de migration
		dsn,
	)
	if err != nil {
		return fmt.Errorf("erreur initialisation migrate: %w", err)
	}

	if err := m.Up(); err != nil && err != migrate.ErrNoChange {
		return fmt.Errorf("erreur migration up: %w", err)
	}

	version, dirty, _ := m.Version()
	log.Printf("✅ Migrations appliquées — version: %d, dirty: %v", version, dirty)
	return nil
}

// RollbackMigrations fait un rollback d'une migration (down)
func RollbackMigrations(cfg config.DatabaseConfig) error {
	dsn := fmt.Sprintf("pgx5://%s:%s@%s:%s/%s?sslmode=%s",
		cfg.User, cfg.Password, cfg.Host, cfg.Port, cfg.DBName, cfg.SSLMode)

	m, err := migrate.New("file://migrations", dsn)
	if err != nil {
		return fmt.Errorf("erreur initialisation migrate: %w", err)
	}

	if err := m.Steps(-1); err != nil {
		return fmt.Errorf("erreur rollback: %w", err)
	}

	log.Println("✅ Rollback effectué")
	return nil
}
