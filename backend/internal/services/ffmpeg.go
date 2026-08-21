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

	"github.com/google/uuid"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/pkg/errors"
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
func (f *FFmpegService) GenerateHLS(ctx context.Context, mediaID uuid.UUID, inputPath string) (*TranscodeJob, error) {
	log.Println("Le chemin de l'input du media uploader :", inputPath)

	outputDir := filepath.Join(f.cfg.HLSOutputDir, mediaID.String())
	err := os.MkdirAll(outputDir, 0755)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de création du dossier", err)
	}

	job := &TranscodeJob{
		MediaID:   mediaID.String(),
		InputPath: inputPath,
		OutputDir: outputDir,
		Status:    "processing",
	}
	transcodeJobs[mediaID.String()] = job

	// Exécuter FFmpeg de manière asynchrone
	err = f.runTranscode(ctx, job)
	if err != nil {
		log.Printf("transcode job err: %v", err)
	}

	return job, nil
}

func (f *FFmpegService) runTranscode(ctx context.Context, job *TranscodeJob) error {
	// Commande FFmpeg pour générer HLS multi-bitrate
	// Adapté pour une connexion Orange Mali (bande passante limitée)
	cmd := exec.CommandContext(ctx,
		"ffmpeg",
		"-i", job.InputPath,
		"-hide_banner", "-y",
		"-loglevel", "verbose",

		// Découper la vidéo en 3 flux et les redimensionner
		"-filter_complex",
		"[0:v]split=3[v1080][v720][v480];"+
			"[v1080]scale=w=1920:h=1080:force_original_aspect_ratio=decrease:force_divisible_by=2[v1080out];"+
			"[v720]scale=w=1280:h=720:force_original_aspect_ratio=decrease:force_divisible_by=2[v720out];"+
			"[v480]scale=w=854:h=480:force_original_aspect_ratio=decrease:force_divisible_by=2[v480out]",

		// ---------- 1080p ----------
		"-map", "[v1080out]", "-map", "0:a:0?",
		"-c:v", "libx264", "-profile:v", "main", "-level:v", "4.0",
		"-b:v", "4000k", "-maxrate", "4500k", "-bufsize", "8000k",
		"-c:a", "aac", "-b:a", "192k", "-ar", "48000",
		"-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
		"-hls_segment_filename", filepath.Join(job.OutputDir, "1080p_%03d.ts"),
		filepath.Join(job.OutputDir, "1080p.m3u8"),

		// ---------- 720p ----------
		"-map", "[v720out]", "-map", "0:a:0?",
		"-c:v", "libx264", "-profile:v", "main", "-level:v", "3.1",
		"-b:v", "2000k", "-maxrate", "2200k", "-bufsize", "4000k",
		"-c:a", "aac", "-b:a", "128k", "-ar", "48000",
		"-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
		"-hls_segment_filename", filepath.Join(job.OutputDir, "720p_%03d.ts"),
		filepath.Join(job.OutputDir, "720p.m3u8"),

		// ---------- 480p ----------
		"-map", "[v480out]", "-map", "0:a:0?",
		"-c:v", "libx264", "-profile:v", "baseline", "-level:v", "3.0",
		"-b:v", "800k", "-maxrate", "900k", "-bufsize", "1600k",
		"-c:a", "aac", "-b:a", "96k", "-ar", "44100",
		"-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
		"-hls_segment_filename", filepath.Join(job.OutputDir, "480p_%03d.ts"),
		filepath.Join(job.OutputDir, "480p.m3u8"),
	)
	output, err := cmd.CombinedOutput()
	if err != nil {
		outputStr := string(output)
		job.Status = "error"
		job.Error = fmt.Sprintf("FFmpeg error: %v\nOutput: %s", err, outputStr)

		log.Printf("❌ Transcodage échoué pour %s: %v\nFFmpeg output:\n%s", job.MediaID, err, outputStr)

		return errors.NewInternal(
			fmt.Sprintf("❌ Transcodage échoué pour %s: %v\n%s", job.MediaID, err, outputStr),
			err,
		)
	}
	// Créer la playlist master
	masterPlaylist := f.generateMasterPlaylist(job.OutputDir)
	masterPath := filepath.Join(job.OutputDir, "master.m3u8")
	err = os.WriteFile(masterPath, []byte(masterPlaylist), 0644)
	if err != nil {
		return errors.NewInternal("Erreur lors de l'écriture du fichier", err)
	}

	// Générer thumbnail
	err = f.generateThumbnail(job.InputPath, filepath.Join(job.OutputDir, "thumbnail.jpg"))
	if err != nil {
		job.Status = "error"
		job.Error = fmt.Sprintf("Erreur thumbnail: %v", err)
		return errors.NewInternal("Erreur lors de la géneration du Thumbnail", err)
	}

	job.Status = "completed"
	job.Progress = 100
	log.Printf("✅ Transcodage terminé pour %s", job.MediaID)
	return nil
}

func (f *FFmpegService) generateMasterPlaylist(outputDir string) string {
	return `#EXTM3U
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
`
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
