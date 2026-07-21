package services

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/scom/media-delivery/internal/config"
)

type FFmpegService struct {
	cfg config.FFmpegConfig
}

type TranscodeJob struct {
	MediaID    string
	InputPath  string
	OutputDir  string
	Status     string
	Progress   float64
	Resolution string
	Error      string
}

var transcodeJobs = make(map[string]*TranscodeJob)

func NewFFmpegService(cfg config.FFmpegConfig) *FFmpegService {
	// Créer le dossier HLS s'il n'existe pas
	os.MkdirAll(cfg.HLSOutputDir, 0755)
	return &FFmpegService{cfg: cfg}
}

// GenerateHLS crée une playlist HLS avec plusieurs résolutions
func (f *FFmpegService) GenerateHLS(ctx context.Context, mediaID, inputPath string) (*TranscodeJob, error) {
	outputDir := filepath.Join(f.cfg.HLSOutputDir, mediaID)
	os.MkdirAll(outputDir, 0755)

	job := &TranscodeJob{
		MediaID:   mediaID,
		InputPath: inputPath,
		OutputDir: outputDir,
		Status:    "processing",
	}
	transcodeJobs[mediaID] = job

	// Exécuter FFmpeg de manière asynchrone
	go f.runTranscode(job)

	return job, nil
}

func (f *FFmpegService) runTranscode(job *TranscodeJob) {
	// Commande FFmpeg pour générer HLS multi-bitrate
	// Adapté pour une connexion Orange Mali (bande passante limitée)
	cmd := exec.Command("ffmpeg",
		"-i", job.InputPath,
		"-hide_banner", "-y",
		// 1080p — qualité haute
		"-vf", "scale=w=1920:h=1080:force_original_aspect_ratio=decrease",
		"-c:v", "libx264", "-profile:v", "main", "-level:v", "4.0",
		"-b:v", "4000k", "-maxrate", "4500k", "-bufsize", "8000k",
		"-c:a", "aac", "-b:a", "192k", "-ar", "48000",
		"-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
		"-hls_segment_filename", filepath.Join(job.OutputDir, "1080p_%03d.ts"),
		filepath.Join(job.OutputDir, "1080p.m3u8"),
		// 720p — qualité standard
		"-vf", "scale=w=1280:h=720:force_original_aspect_ratio=decrease",
		"-c:v", "libx264", "-profile:v", "main", "-level:v", "3.1",
		"-b:v", "2000k", "-maxrate", "2200k", "-bufsize", "4000k",
		"-c:a", "aac", "-b:a", "128k", "-ar", "48000",
		"-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
		"-hls_segment_filename", filepath.Join(job.OutputDir, "720p_%03d.ts"),
		filepath.Join(job.OutputDir, "720p.m3u8"),
		// 480p — qualité data-saver pour mobile
		"-vf", "scale=w=854:h=480:force_original_aspect_ratio=decrease",
		"-c:v", "libx264", "-profile:v", "baseline", "-level:v", "3.0",
		"-b:v", "800k", "-maxrate", "900k", "-bufsize", "1600k",
		"-c:a", "aac", "-b:a", "96k", "-ar", "44100",
		"-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
		"-hls_segment_filename", filepath.Join(job.OutputDir, "480p_%03d.ts"),
		filepath.Join(job.OutputDir, "480p.m3u8"),
	)

	output, err := cmd.CombinedOutput()
	if err != nil {
		job.Status = "error"
		job.Error = fmt.Sprintf("FFmpeg error: %v\nOutput: %s", err, string(output))
		log.Printf("❌ Transcodage échoué pour %s: %v", job.MediaID, err)
		return
	}

	// Créer la playlist master
	masterPlaylist := f.generateMasterPlaylist(job.OutputDir)
	masterPath := filepath.Join(job.OutputDir, "master.m3u8")
	os.WriteFile(masterPath, []byte(masterPlaylist), 0644)

	// Générer thumbnail
	f.generateThumbnail(job.InputPath, filepath.Join(job.OutputDir, "thumbnail.jpg"))

	job.Status = "completed"
	job.Progress = 100
	log.Printf("✅ Transcodage terminé pour %s", job.MediaID)
}

func (f *FFmpegService) generateMasterPlaylist(outputDir string) string {
	return fmt.Sprintf(`#EXTM3U
#EXT-X-VERSION:3

# 1080p
#EXT-X-STREAM-INF:BANDWIDTH=4500000,RESOLUTION=1920x1080
1080p.m3u8

# 720p
#EXT-X-STREAM-INF:BANDWIDTH=2500000,RESOLUTION=1280x720
720p.m3u8

# 480p
#EXT-X-STREAM-INF:BANDWIDTH=1000000,RESOLUTION=854x480
480p.m3u8
`)
}

func (f *FFmpegService) generateThumbnail(inputPath, outputPath string) error {
	cmd := exec.Command("ffmpeg",
		"-i", inputPath,
		"-ss", "00:00:05",
		"-vframes", "1",
		"-vf", "scale=480:-1",
		"-q:v", "2",
		outputPath,
	)
	return cmd.Run()
}

func (f *FFmpegService) GetJobStatus(mediaID string) *TranscodeJob {
	if job, ok := transcodeJobs[mediaID]; ok {
		return job
	}
	return nil
}

// GetVideoDuration retourne la durée en secondes
func (f *FFmpegService) GetVideoDuration(path string) (int, error) {
	cmd := exec.Command("ffprobe",
		"-v", "error",
		"-show_entries", "format=duration",
		"-of", "default=noprint_wrappers=1:nokey=1",
		path,
	)
	output, err := cmd.Output()
	if err != nil {
		return 0, err
	}

	durationStr := strings.TrimSpace(string(output))
	duration, err := strconv.ParseFloat(durationStr, 64)
	if err != nil {
		return 0, err
	}

	return int(duration), nil
}

// ExtractMetadata extrait les métadonnées vidéo
func (f *FFmpegService) ExtractMetadata(path string) (map[string]string, error) {
	cmd := exec.Command("ffprobe",
		"-v", "quiet",
		"-print_format", "json",
		"-show_format",
		"-show_streams",
		path,
	)
	output, err := cmd.Output()
	if err != nil {
		return nil, err
	}

	// Dans la vraie implémentation, parser le JSON
	_ = output
	return map[string]string{
		"format": "parsed",
	}, nil
}
