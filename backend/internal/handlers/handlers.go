package handlers

import (
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/services"
)

type Handler struct {
	auth   *services.AuthService
	media  *services.MediaService
	ffmpeg *services.FFmpegService
	cfg    *config.Config
}

func NewHandler(
	auth *services.AuthService,
	media *services.MediaService,
	ffmpeg *services.FFmpegService,
	cfg *config.Config,
) *Handler {
	return &Handler{
		auth:   auth,
		media:  media,
		ffmpeg: ffmpeg,
		cfg:    cfg,
	}
}
