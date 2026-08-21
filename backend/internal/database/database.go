package database

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/scom/media-delivery/internal/config"
	pgxUUID "github.com/vgarvardt/pgx-google-uuid/v5"
)

type Database struct {
	Pool *pgxpool.Pool
}

func NewDatabase(cfg config.DatabaseConfig) *Database {
	dsn := fmt.Sprintf("postgres://%s:%s@%s:%s/%s?sslmode=%s",
		cfg.User, cfg.Password, cfg.Host, cfg.Port, cfg.DBName, cfg.SSLMode)
	poolConfig, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		log.Fatalf("❌ Erreur parsing config PostgreSQL: %v", err)
	}

	poolConfig.MaxConns = 25
	poolConfig.MinConns = 5
	poolConfig.MaxConnLifetime = time.Hour
	poolConfig.MaxConnIdleTime = 30 * time.Minute
	poolConfig.HealthCheckPeriod = 5 * time.Minute
	poolConfig.AfterConnect = func(ctx context.Context, conn *pgx.Conn) error {
		pgxUUID.Register(conn.TypeMap())
		return nil
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	pool, err := pgxpool.NewWithConfig(ctx, poolConfig)
	if err != nil {
		log.Fatalf("❌ Erreur connexion PostgreSQL: %v", err)
	}

	if err := pool.Ping(ctx); err != nil {
		log.Fatalf("❌ PostgreSQL non accessible: %v", err)
	}

	log.Println("✅ PostgreSQL connecté (pgx/v5)")
	return &Database{Pool: pool}
}

func (p *Database) Close() {
	p.Pool.Close()
}
