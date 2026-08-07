package handlers

import (
	"github.com/redis/go-redis/v9"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/services"
)

type Handler struct {
	authSrv    *services.AuthService
	mediaSrv   *services.MediaService
	userSrv    *services.UserService
	ffmpeg     *services.FFmpegService
	cfg        *config.Config
	projectSrv *services.ProjectService
	redisClient  *redis.Client
}

func NewHandler(
	authSrv *services.AuthService,
	mediaSrv *services.MediaService,
	ffmpeg *services.FFmpegService,
	cfg *config.Config,
	userSrv *services.UserService,
	projectSrv *services.ProjectService,
	redisClient *redis.Client,
) *Handler {
	return &Handler{
		authSrv:    authSrv,
		mediaSrv:   mediaSrv,
		ffmpeg:     ffmpeg,
		cfg:        cfg,
		userSrv:    userSrv,
		projectSrv: projectSrv,
		redisClient: redisClient,
	}
}
