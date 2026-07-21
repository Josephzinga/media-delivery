package main

import (
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/handlers"
	"github.com/scom/media-delivery/internal/middleware"
	"github.com/scom/media-delivery/internal/repository"
	"github.com/scom/media-delivery/internal/services"
)

func main() {
	// Charger .env en développement
	if os.Getenv("SERVER_ENV") != "production" {
		godotenv.Load()
	}

	// Configuration
	cfg := config.Load()

	// Mode Gin
	if cfg.ServerEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Connexions
	db := repository.NewPostgres(cfg.Database)
	redisClient := services.NewRedis(cfg.Redis)
	minioClient := services.NewMinIO(cfg.MinIO)

	// Services
	authService := services.NewAuthService(cfg.JWT, redisClient)
	mediaService := services.NewMediaService(db, minioClient, cfg)
	ffmpegService := services.NewFFmpegService(cfg.FFmpeg)

	// Handlers
	h := handlers.NewHandler(authService, mediaService, ffmpegService, cfg)

	// Router
	r := gin.New()
	r.Use(gin.Recovery())
	r.Use(middleware.Logger())
	r.Use(middleware.CORS(cfg.CORSOrigin))

	// Health check
	r.GET("/health", h.HealthCheck)

	// Auth public
	auth := r.Group("/api/auth")
	{
		auth.POST("/login", h.Login)
		auth.POST("/refresh", h.RefreshToken)
		auth.POST("/register", h.Register)
	}

	// Routes protégées
	api := r.Group("/api")
	api.Use(middleware.JWTAuth(authService))
	api.Use(middleware.RateLimiter(redisClient))
	{
		// Utilisateurs
		api.GET("/me", h.GetMe)

		// Médias
		api.GET("/media", h.ListMedia)
		api.GET("/media/:id", h.GetMedia)
		api.POST("/media", h.CreateMedia)
		api.DELETE("/media/:id", h.DeleteMedia)

		// Upload par chunks
		api.POST("/upload/init", h.InitUpload)
		api.POST("/upload/chunk/:uploadId", h.UploadChunk)
		api.POST("/upload/complete/:uploadId", h.CompleteUpload)

		// Streaming & Download
		api.GET("/media/:id/stream", h.StreamHLS)
		api.GET("/media/:id/download", h.DownloadMedia)

		// Transcodage
		api.POST("/media/:id/transcode", h.RequestTranscode)
		api.GET("/media/:id/transcode/status", h.TranscodeStatus)
	}

	// Servir les fichiers HLS statiques (accès avec token dans query param)
	r.GET("/hls/:mediaId/*filepath", h.ServeHLS)

	log.Printf("🚀 Serveur démarré sur le port %s", cfg.ServerPort)
	if err := r.Run(":" + cfg.ServerPort); err != nil {
		log.Fatalf("Erreur démarrage serveur: %v", err)
	}
}
