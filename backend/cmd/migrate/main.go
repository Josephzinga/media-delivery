package main

// Ce fichier est un outil CLI pour gerer les migrations manuellement.
// Usage: go run cmd/migrate/main.go [up|down|version|force]
//
// Exemples:
//   go run cmd/migrate/main.go up       -- applique toutes les migrations
//   go run cmd/migrate/main.go down 1   -- rollback 1 migration
//   go run cmd/migrate/main.go version  -- voir la version actuelle

import (
	"fmt"
	"log"
	"os"
	"strconv"

	"github.com/golang-migrate/migrate/v4"
	_ "github.com/golang-migrate/migrate/v4/database/pgx/v5"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	"github.com/joho/godotenv"
	"github.com/scom/media-delivery/internal/config"
)

func main() {
	_ = godotenv.Load()
	cfg := config.Load()

	dsn := fmt.Sprintf("pgx5://%s:%s@%s:%s/%s?sslmode=%s",
		cfg.Database.User, cfg.Database.Password, cfg.Database.Host,
		cfg.Database.Port, cfg.Database.DBName, cfg.Database.SSLMode)

	m, err := migrate.New("file://migrations", dsn)
	if err != nil {
		log.Fatal(err)
	}

	if len(os.Args) < 2 {
		fmt.Println("Usage: go run cmd/migrate/main.go [up|down|version|force N]")
		return
	}

	switch os.Args[1] {
	case "up":
		if err := m.Up(); err != nil && err != migrate.ErrNoChange {
			log.Fatal(err)
		}
		fmt.Println("✅ Migrations appliquees")

	case "down":
		steps := 1
		if len(os.Args) > 2 {
			steps, _ = strconv.Atoi(os.Args[2])
		}
		if err := m.Steps(-steps); err != nil {
			log.Fatal(err)
		}
		fmt.Printf("✅ Rollback de %d migration(s)", steps)

	case "version":
		v, dirty, _ := m.Version()
		fmt.Printf("Version: %d | Dirty: %v \n", v, dirty)

	case "force":
		if len(os.Args) < 3 {
			fmt.Println("Usage: force N")
			return
		}
		v, _ := strconv.Atoi(os.Args[2])
		if err := m.Force(v); err != nil {
			log.Fatal(err)
		}
		fmt.Printf("✅ Force version %d", v)

	default:
		fmt.Println("Commande inconnue. Utilisez: up, down, version, force")
	}
}
