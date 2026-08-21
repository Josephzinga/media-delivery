package services

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"time"

	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/pkg/errors"
)

// UploadStatus représente l'état d'une session d'upload
type UploadStatus string

const (
	UploadStatusPending   UploadStatus = "pending"
	UploadStatusUploading UploadStatus = "uploading"
	UploadStatusCompleted UploadStatus = "completed"
	UploadStatusFailed    UploadStatus = "failed"
)

const uploadSessionTTL = 24 * time.Hour

// UploadSession est la struct sérialisée en JSON dans Redis (clé unique par upload)
type UploadSession struct {
	UploadID    string       `json:"upload_id"`
	MediaID     uuid.UUID    `json:"media_id"`
	FileName    string       `json:"file_name"`
	MimeType    string       `json:"mime_type"`
	TotalSize   uint         `json:"total_size"`
	ChunkSize   int          `json:"chunk_size"`
	TotalChunks int          `json:"total_chunks"`
	Status      UploadStatus `json:"status"`
	CreatedAt   time.Time    `json:"created_at"`
}

// UploadData est la réponse retournée au client après Init
type UploadData struct {
	UploadID    string `json:"upload_id"`
	ChunkSize   int    `json:"chunk_size"`
	TotalChunks int    `json:"total_chunks"`
}

// ChunkProgress est la réponse retournée après chaque chunk reçu
type ChunkProgress struct {
	ChunkIndex      int     `json:"chunk_index"`
	Received        int64   `json:"received"`
	TotalChunks     int     `json:"total_chunks"`
	ProgressPercent float64 `json:"progress_percent"`
}

// CompleteResult est la réponse retournée après assemblage + upload MinIO
type CompleteResult struct {
	MediaID    string `json:"media_id"`
	Status     string `json:"status"`
	ObjectName string `json:"object_name"`
}

type UploadService struct {
	cfg         *config.Config
	redisClient *redis.Client
	mediaSrv    *MediaService
	ffmpeg      *FFmpegService
	minioSrv    *MinIOService
}

func NewUploadService(cfg *config.Config, redisClient *redis.Client, mediaSrv *MediaService, ffmpeg *FFmpegService, minioSrv *MinIOService) *UploadService {
	return &UploadService{
		cfg:         cfg,
		redisClient: redisClient,
		mediaSrv:    mediaSrv,
		ffmpeg:      ffmpeg,
		minioSrv:    minioSrv,
	}
}

// --- Init ---

func (s *UploadService) Init(ctx context.Context, fileName string, totalSize uint, mimeType string, mediaID uuid.UUID) (*UploadData, error) {
	uploadID := uuid.New().String()
	chunkSize := s.cfg.Upload.ChunkSize
	totalChunks := int((totalSize + uint(chunkSize) - 1) / uint(chunkSize))

	if err := os.MkdirAll(s.uploadDir(uploadID), 0775); err != nil {
		return nil, errors.NewInternal("Erreur lors de la création du dossier temporaire.", err)
	}

	session := &UploadSession{
		UploadID:    uploadID,
		MediaID:     mediaID,
		FileName:    fileName,
		MimeType:    mimeType,
		TotalSize:   totalSize,
		ChunkSize:   chunkSize,
		TotalChunks: totalChunks,
		Status:      UploadStatusPending,
		CreatedAt:   time.Now(),
	}

	if err := s.saveSession(ctx, session); err != nil {
		return nil, err
	}

	return &UploadData{
		UploadID:    uploadID,
		ChunkSize:   chunkSize,
		TotalChunks: totalChunks,
	}, nil
}

// --- SaveChunk ---

func (s *UploadService) SaveChunk(ctx context.Context, uploadID string, chunkIndex int, chunk io.Reader) (*ChunkProgress, error) {
	session, err := s.getSession(ctx, uploadID)
	if err != nil {
		return nil, err
	}

	if chunkIndex < 0 || chunkIndex >= session.TotalChunks {
		return nil, errors.NewBadRequest("chunk_index hors limites.")
	}

	chunkPath := filepath.Join(s.uploadDir(uploadID), fmt.Sprintf("chunk_%d", chunkIndex))
	out, err := os.Create(chunkPath)
	if err != nil {
		return nil, errors.NewInternal("Erreur sauvegarde chunk.", err)
	}
	defer func(out *os.File) {
		err := out.Close()
		if err != nil {
			log.Fatal("Erreur lors de fermeture du fichier", err)
		}
	}(out)

	if _, err := io.Copy(out, chunk); err != nil {
		return nil, errors.NewInternal("Erreur écriture chunk.", err)
	}

	if session.Status == UploadStatusPending {
		session.Status = UploadStatusUploading
		if err := s.saveSession(ctx, session); err != nil {
			return nil, err
		}
	}

	// SAdd atomique — sûr même avec des chunks envoyés en parallèle
	if err := s.redisClient.SAdd(ctx, chunksSetKey(uploadID), chunkIndex).Err(); err != nil {
		return nil, errors.NewInternal("Erreur enregistrement progression chunk.", err)
	}
	// TTL aligné sur la session pour éviter les sets orphelins
	s.redisClient.Expire(ctx, chunksSetKey(uploadID), uploadSessionTTL)

	received, err := s.redisClient.SCard(ctx, chunksSetKey(uploadID)).Result()
	if err != nil {
		return nil, errors.NewInternal("Erreur lecture progression.", err)
	}

	return &ChunkProgress{
		ChunkIndex:      chunkIndex,
		Received:        received,
		TotalChunks:     session.TotalChunks,
		ProgressPercent: float64(received) / float64(session.TotalChunks) * 100,
	}, nil
}

// --- Complete ---

func (s *UploadService) Completev1(ctx context.Context, uploadID, bucketName string) (*CompleteResult, error) {
	session, err := s.getSession(ctx, uploadID)
	if err != nil {
		return nil, err
	}

	// Vérifier que tous les chunks sont bien arrivés avant d'assembler
	received, err := s.redisClient.SCard(ctx, chunksSetKey(uploadID)).Result()
	if err != nil {
		return nil, errors.NewInternal("Erreur vérification progression.", err)
	}
	if int(received) != session.TotalChunks {
		return nil, errors.NewBadRequest(
			fmt.Sprintf("Upload incomplet : %d/%d chunks reçus.", received, session.TotalChunks),
		)
	}

	dir := s.uploadDir(uploadID)
	finalPath := filepath.Join(dir, "final_"+session.FileName)
	log.Println("Le chemin finial est: ", finalPath)

	finalFile, err := os.Create(finalPath)
	if err != nil {
		return nil, errors.NewInternal("Erreur création fichier final.", err)
	}

	// Chunks indexés 0..TotalChunks-1
	for i := 0; i < session.TotalChunks; i++ {
		chunkPath := filepath.Join(dir, fmt.Sprintf("chunk_%d", i))
		chunkData, err := os.ReadFile(chunkPath)
		if err != nil {
			finalFile.Close()
			return nil, errors.NewInternal(fmt.Sprintf("Chunk %d manquant lors de l'assemblage.", i), err)
		}
		if _, err := finalFile.Write(chunkData); err != nil {
			finalFile.Close()
			return nil, errors.NewInternal("Erreur écriture fichier final.", err)
		}
	}
	if err := finalFile.Close(); err != nil {
		return nil, errors.NewInternal("Erreur fermeture fichier final.", err)
	}

	stat, err := os.Stat(finalPath)
	if err != nil {
		return nil, errors.NewInternal("Erreur lecture métadonnées fichier final.", err)
	}

	objectName := fmt.Sprintf("uploads/%s/%s", session.MediaID, session.FileName)

	if _, err := s.minioSrv.UploadFile(ctx, bucketName, objectName, finalPath, stat.Size(),
		session.MimeType); err != nil {
		return nil, errors.NewInternal("Erreur upload vers MinIO.", err)
	}

	if err := s.mediaSrv.UpdateMediaAfterUpload(session.MediaID, objectName, stat.Size(), session.MimeType); err != nil {
		return nil, errors.NewInternal("Erreur mise à jour média en base.", err)
	}

	status := "ready"
	if isVideo(session.MimeType) {
		status = "processing"
		if err := s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusProcessing, "", objectName); err != nil {
			return nil, errors.NewInternal("Erreur mise à jour statut média.", err)
		}

		cleanupCtx := context.Background()

		go func(finalPath string, mediaID uuid.UUID, dirToClean string) {
			defer func() {
				// Utilisation de dirToClean (passé en paramètre)
				if err := os.RemoveAll(dirToClean); err != nil {
					log.Printf("Erreur lors de la suppression du dossier upload après transcodage: %v", err)
				}

				// Utilisation de cleanupCtx au lieu du ctx de la requête HTTP
				if err := s.redisClient.Del(cleanupCtx, chunksSetKey(uploadID)).Err(); err != nil {
					log.Printf("Erreur lors de la suppression de la clé Redis: %v", err)
				}
			}()

			job, err := s.ffmpeg.GenerateHLS(ctx, mediaID, finalPath)
			if err != nil {
				log.Printf("Erreur GenerateHLS: %v", err)
				return // Le defer s'exécutera quand même
			}

			log.Printf("Job de génération HLS réussi: %v", job)

		}(finalPath, session.MediaID, dir)

	} else {
		if err := os.RemoveAll(dir); err != nil {
			log.Println("Erreur lors de la suppression des fichiers non-vidéo.", err)
		}
		if err := s.redisClient.Del(ctx, chunksSetKey(uploadID)).Err(); err != nil {
			log.Printf("Erreur lors de la suppression de la clé Redis: %v", err)
		}
	}

	session.Status = UploadStatusCompleted
	_ = s.saveSession(ctx, session) // best-effort, la session expire de toute façon

	return &CompleteResult{
		MediaID:    session.MediaID.String(),
		Status:     status,
		ObjectName: objectName,
	}, nil
}

func (s *UploadService) Complete(ctx context.Context, uploadID string, bucketName string) (*CompleteResult, error) {
	session, err := s.getSession(ctx, uploadID)
	if err != nil {
		return nil, err
	}

	received, err := s.redisClient.SCard(ctx, chunksSetKey(uploadID)).Result()
	if err != nil {
		return nil, errors.NewInternal("Erreur vérification progression.", err)
	}
	if int(received) != session.TotalChunks {
		return nil, errors.NewBadRequest(
			fmt.Sprintf("Upload incomplet : %d/%d chunks reçus.", received, session.TotalChunks),
		)
	}

	// Marque le média comme "en assemblage" et répond TOUT DE SUITE
	if err := s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusProcessing, "", ""); err != nil {
		return nil, err
	}

	// Le vrai travail lourd part en arrière-plan, avec un contexte détaché
	// (context.Background() — surtout PAS c.Request.Context(), qui serait annulé
	// dès que cette fonction retourne)
	go s.assembleAndUpload(context.Background(), session, uploadID, bucketName)

	return &CompleteResult{
		MediaID:    session.MediaID.String(),
		Status:     "assembling",
		ObjectName: fmt.Sprintf("uploads/%s/%s", session.MediaID, session.FileName),
	}, nil
}

func (s *UploadService) assembleAndUpload(ctx context.Context, session *UploadSession, uploadID, bucketName string) {
	dir := s.uploadDir(uploadID)
	finalPath := filepath.Join(dir, "final_"+session.FileName)

	finalFile, err := os.Create(finalPath)
	if err != nil {
		s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
		return
	}

	for i := 0; i < session.TotalChunks; i++ {
		chunkPath := filepath.Join(dir, fmt.Sprintf("chunk_%d", i))
		chunkFile, err := os.Open(chunkPath)
		if err != nil {
			finalFile.Close()
			s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
			return
		}
		// io.Copy en streaming, PAS os.ReadFile — évite de charger le chunk entier en RAM
		if _, err := io.Copy(finalFile, chunkFile); err != nil {
			chunkFile.Close()
			finalFile.Close()
			s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
			return
		}
		chunkFile.Close()
	}
	if err := finalFile.Close(); err != nil {
		s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
		return
	}

	stat, err := os.Stat(finalPath)
	if err != nil {
		s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
		return
	}

	objectName := fmt.Sprintf("uploads/%s/%s", session.MediaID, session.FileName)
	if _, err := s.minioSrv.UploadFile(ctx, bucketName, objectName, finalPath, stat.Size(), session.MimeType); err != nil {
		s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
		return
	}

	if err := s.mediaSrv.UpdateMediaAfterUpload(session.MediaID, objectName, stat.Size(), session.MimeType); err != nil {
		return
	}

	if isVideo(session.MimeType) {
		s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusProcessing, "", "")

		// Bloquant ICI — on est déjà dans une goroutine (lancée depuis Complete),
		// donc pas besoin (et surtout pas question) d'en relancer une autre.
		func() {
			defer func() {
				if err := os.Remove(finalPath); err != nil {
					log.Printf("Erreur suppression fichier temp %s: %v", finalPath, err)
				}
			}()

			if _, err := s.ffmpeg.GenerateHLS(ctx, session.MediaID, finalPath); err != nil {
				log.Printf("Transcodage échoué pour %s: %v", session.MediaID, err)
				s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusError, "", "")
				return
			}
			s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusReady, "", "")
		}()
	} else {
		s.mediaSrv.UpdateMediaStatus(session.MediaID, models.StatusReady, "", "")
	}

	s.redisClient.Del(ctx, chunksSetKey(uploadID))
	os.RemoveAll(dir) // s
}

func isVideo(mimeType string) bool {
	switch mimeType {
	case "video/mp4", "video/quicktime", "video/x-msvideo", "video/webm":
		return true
	default:
		return false
	}
}

// --- clés Redis ---

func sessionKey(uploadID string) string {
	return fmt.Sprintf("upload:%s:session", uploadID)
}

func chunksSetKey(uploadID string) string {
	return fmt.Sprintf("upload:%s:chunks", uploadID)
}

// --- helpers internes ---

func (s *UploadService) getSession(ctx context.Context, uploadID string) (*UploadSession, error) {
	raw, err := s.redisClient.Get(ctx, sessionKey(uploadID)).Result()
	if err == redis.Nil {
		return nil, errors.NewNotFound("Session d'upload introuvable ou expirée.")
	}
	if err != nil {
		return nil, errors.NewInternal("Erreur lecture session upload.", err)
	}

	var session UploadSession
	if err := json.Unmarshal([]byte(raw), &session); err != nil {
		return nil, errors.NewInternal("Session d'upload corrompue.", err)
	}
	return &session, nil
}

func (s *UploadService) saveSession(ctx context.Context, session *UploadSession) error {
	data, err := json.Marshal(session)
	if err != nil {
		return errors.NewInternal("Erreur sérialisation session upload.", err)
	}
	if err := s.redisClient.Set(ctx, sessionKey(session.UploadID), data, uploadSessionTTL).Err(); err != nil {
		return errors.NewInternal("Erreur écriture session upload.", err)
	}
	return nil
}

func (s *UploadService) uploadDir(uploadID string) string {
	return filepath.Join(s.cfg.Upload.TempPath, uploadID)
}
