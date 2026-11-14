package main

import (
	"errors"
	"log"
	"net/http"
	"os"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/database"
	"github.com/scom/media-delivery/internal/handlers"
	"github.com/scom/media-delivery/internal/handlers/auth"
	"github.com/scom/media-delivery/internal/repository"
	api "github.com/scom/media-delivery/internal/router"
	"github.com/scom/media-delivery/internal/services"
	"github.com/scom/media-delivery/internal/utils"
)

func main() {
	// Charger .env en développement
	if os.Getenv("SERVER_ENV") != "production" {
		godotenv.Load()
	}

	// Configuration
	cfg := config.Load()

	// Mode Gin
	if cfg.Server.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Connexions
	db := database.NewDatabase(cfg.Database)
	defer db.Close()

	// Lancer les migrations (golang-migrate)
	if err := database.RunMigrations(cfg.Database); err != nil {
		log.Fatalf("❌ Erreur migrations: %v", err)
	}

	utils.SetupValidator()

	redisClient := services.NewRedis(cfg.Redis)

	userRepo := repository.NewUserRepository(db.Pool)
	mediaRepo := repository.NewMediaRepository(db.Pool)
	minioClient := services.NewMinIO(cfg.MinIO, mediaRepo)
	projectRepo := repository.NewProjectRepository(db.Pool)
	verificationCodeRepo := repository.NewVerificationCodeRepository(db.Pool)

	// Services
	authSrv := services.NewAuthService(cfg.JWT, redisClient, userRepo, verificationCodeRepo)
	ffmpegSrv := services.NewFFmpegService(cfg.FFmpeg)
	mediaSrv := services.NewMediaService(mediaRepo, minioClient, cfg, ffmpegSrv)
	userSrv := services.NewUserService(userRepo)
	projectSrv := services.NewProjectService(projectRepo, userRepo)
	uploadSrv := services.NewUploadService(cfg, redisClient, mediaSrv, ffmpegSrv, minioClient)

	// handlers
	authHandler := auth.NewAuthHandler(authSrv, userSrv, cfg)
	mediaHandler := handlers.NewMediaHandler(mediaSrv, minioClient)
	rawHandler := handlers.NewRawHandler(minioClient, mediaSrv, userSrv)
	streamHandler := handlers.NewStreamHandler(mediaSrv, cfg, ffmpegSrv)
	uploadHandler := handlers.NewUploadHandler(uploadSrv)
	projectHandler := handlers.NewProjectHandler(projectSrv)
	userHandler := handlers.NewUserHandler(userSrv)

	router := api.NewRouter(
		api.RouterConfig{
			Config:         cfg,
			AuthHandler:    authHandler,
			MediaHandler:   mediaHandler,
			StreamHandler:  streamHandler,
			UploadHandler:  uploadHandler,
			ProjectHandler: projectHandler,
			UserHandler:    userHandler,
			RawHandler:     rawHandler,
			ConfigService: &api.ConfigService{
				AuthSrv:     authSrv,
				RedisClient: redisClient,
			},
		},
	)
	srv := &http.Server{
		Addr:         ":" + cfg.Server.Port,
		Handler:      router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
	}

	log.Printf("🚀 Serveur démarré sur le port %s", cfg.Server.Port)
	if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		log.Fatalf("Erreur démarrage serveur: %v", err)
	}
}
