package services

import (
	"context"
	"fmt"
	"io"
	"log"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/scom/media-delivery/internal/config"
)

type MinIOService struct {
	client *minio.Client
	bucket string
}

func NewMinIO(cfg config.MinIOConfig) *MinIOService {
	client, err := minio.New(cfg.Endpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(cfg.AccessKey, cfg.SecretKey, ""),
		Secure: cfg.UseSSL,
	})
	if err != nil {
		log.Fatalf("❌ MinIO connexion échouée: %v", err)
	}

	// Vérifier bucket
	ctx := context.Background()
	exists, err := client.BucketExists(ctx, cfg.Bucket)
	if err != nil {
		log.Fatalf("❌ Erreur vérification bucket: %v", err)
	}
	if !exists {
		log.Printf("⚠️ Bucket %s n'existe pas encore, il sera créé par minio-init", cfg.Bucket)
	}

	log.Println("✅ MinIO connecté")
	return &MinIOService{client: client, bucket: cfg.Bucket}
}

// UploadFile upload un fichier vers MinIO
func (m *MinIOService) UploadFile(ctx context.Context, objectName string, reader interface{}, size int64, contentType string) (string, error) {
	var uploadInfo minio.UploadInfo
	var err error

	opts := minio.PutObjectOptions{ContentType: contentType}

	switch r := reader.(type) {
	case io.Reader:
		uploadInfo, err = m.client.PutObject(ctx, m.bucket, objectName, r, size, opts)
	default:
		return "", fmt.Errorf("type de reader non supporté")
	}

	if err != nil {
		return "", err
	}

	return uploadInfo.Location, nil
}

// GetPresignedURL génère une URL présignée pour téléchargement direct
func (m *MinIOService) GetPresignedURL(ctx context.Context, objectName string, expiry time.Duration) (string, error) {
	reqParams := make(map[string][]string)
	reqParams["response-content-disposition"] = []string{fmt.Sprintf("attachment; filename=%s", objectName)}

	presignedURL, err := m.client.PresignedGetObject(ctx, m.bucket, objectName, expiry, reqParams)
	if err != nil {
		return "", err
	}
	return presignedURL.String(), nil
}

// GetPresignedUploadURL génère une URL pour upload direct (browser -> MinIO)
func (m *MinIOService) GetPresignedUploadURL(ctx context.Context, objectName string, expiry time.Duration) (string, error) {
	presignedURL, err := m.client.PresignedPutObject(ctx, m.bucket, objectName, expiry)
	if err != nil {
		return "", err
	}
	return presignedURL.String(), nil
}

// DeleteObject supprime un fichier
func (m *MinIOService) DeleteObject(ctx context.Context, objectName string) error {
	return m.client.RemoveObject(ctx, m.bucket, objectName, minio.RemoveObjectOptions{})
}

// GetObject récupère un objet pour streaming
func (m *MinIOService) GetObject(ctx context.Context, objectName string) (*minio.Object, error) {
	return m.client.GetObject(ctx, m.bucket, objectName, minio.GetObjectOptions{})
}
