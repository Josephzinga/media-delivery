package api

import (
	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/handlers"
	"github.com/scom/media-delivery/internal/handlers/auth"
	"github.com/scom/media-delivery/internal/middleware"
	"github.com/scom/media-delivery/internal/services"
)

type RouterConfig struct {
	Config         *config.Config
	AuthHandler    *auth.AuthHandler
	MediaHandler   *handlers.MediaHandler
	StreamHandler  *handlers.StreamHandler
	UploadHandler  *handlers.UploadHandler
	ProjectHandler *handlers.ProjectHandler
	UserHandler    *handlers.UserHandler

	ConfigService *ConfigService
}

type ConfigService struct {
	AuthSrv     *services.AuthService
	RedisClient *redis.Client
}

func NewRouter(cfg RouterConfig) *gin.Engine {
	if cfg.Config.Server.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Router
	router := gin.Default()
	router.Use(gin.Recovery())
	router.Use(middleware.Logger())
	router.Use(middleware.CORS(cfg.Config.CORSOrigin))

	// Health check
	router.GET("/health", cfg.AuthHandler.HealthCheck)

	// Auth public
	auth := router.Group("/api/auth")
	{
		auth.POST("/login", cfg.AuthHandler.Login)
		auth.POST("/refresh", cfg.AuthHandler.RefreshToken)
		auth.POST("/register", cfg.AuthHandler.Register)
		auth.POST("/forgot-password", cfg.AuthHandler.ForgotPassword)
		auth.POST("/verifiy-code", cfg.AuthHandler.VerifyCode)
		auth.POST("/resend-code", cfg.AuthHandler.ResendCode)
		auth.POST("/reset-password", cfg.AuthHandler.ResetPassword)

	}

	// Routes protégées
	api := router.Group("/api")
	api.Use(middleware.JWTAuth(cfg.ConfigService.AuthSrv))
	api.Use(middleware.RateLimiter(cfg.ConfigService.RedisClient))
	{
		// Utilisateurs
		api.GET("/me", cfg.UserHandler.GetMe)
		api.GET("/clients", middleware.RequireRole("admin", "staff"), cfg.UserHandler.ListClients)
		api.GET("/users", middleware.RequireRole("admin"), cfg.UserHandler.LIstUsers)
		api.DELETE("/users/:id", cfg.UserHandler.DeleteUser)
		api.POST("/profiles", cfg.UserHandler.CreateProfile)

		// Médias
		api.GET("/media", cfg.MediaHandler.ListMedia)
		api.GET("/media/:id", cfg.MediaHandler.GetMedia)
		api.POST("/media", cfg.MediaHandler.CreateMedia)
		api.DELETE("/media/:id", cfg.MediaHandler.DeleteMedia)
		api.GET("/media/object/:name", cfg.MediaHandler.GetObject)
		api.GET("/buckets", cfg.MediaHandler.ListBuckets)
		api.GET("/buckets/:bucket/children", middleware.RequireRole("admin", "staff"), cfg.MediaHandler.GetBucketChildren)
		api.GET("/buckets/:bucket/tree", middleware.RequireRole("admin", "staff"), cfg.MediaHandler.GetBucketTree)

		api.POST("/projects", cfg.ProjectHandler.Create)
		api.GET("/projects", middleware.RequireRole("admin", "staff"), cfg.ProjectHandler.Lists)

		// Upload par chunks
		api.POST("/upload/init", cfg.UploadHandler.InitUpload)
		api.POST("/upload/chunk/:uploadId", cfg.UploadHandler.UploadChunk)
		api.POST("/upload/complete/:uploadId", cfg.UploadHandler.CompleteUpload)

		// Streaming & Download
		api.GET("/media/:id/stream", cfg.StreamHandler.StreamHLS)
		api.GET("/media/:id/download", cfg.StreamHandler.DownloadMedia)

		// Transcodage
		api.POST("/media/:id/transcode", cfg.StreamHandler.RequestTranscode)
		api.GET("/media/:id/transcode/status", cfg.StreamHandler.TranscodeStatus)
	}

	// Servir les fichiers HLS statiques (accès avec token dans query param)
	router.GET("/hls/:mediaId/*filepath", cfg.StreamHandler.ServeHLS)

	return router
}
