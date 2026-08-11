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
	buckets *[]string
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
	var exists bool
	if cfg.Buckets != nil {
		for _, bucket := range *cfg.Buckets {
			exists, err = client.BucketExists(ctx, bucket)
			if err != nil {
				log.Fatalf("❌ Erreur vérification bucket: %v \n", err)
			}
			if !exists {
				log.Printf("⚠️ Bucket %s n'existe pas encore, il sera créé par minio-init \n", bucket)
			} else {
				log.Printf("Buckets existant %s \n", bucket)
			}
			
		}
	}
	
	log.Println("✅ MinIO connecté")
	return &MinIOService{client: client, buckets: cfg.Buckets}
}

// UploadFile upload un fichier vers MinIO
func (m *MinIOService) UploadFile(ctx context.Context, objectName string, reader interface{}, size int64, contentType string) (string, error) {
	var uploadInfo minio.UploadInfo
	var err error

	opts := minio.PutObjectOptions{ContentType: contentType}
		bucketName := "java-courses"

	switch r := reader.(type) {
	case io.Reader:
		uploadInfo, err = m.client.PutObject(ctx, bucketName, objectName, r, size, opts)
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

	bucketName := "java-courses"

	presignedURL, err := m.client.PresignedGetObject(ctx, bucketName, objectName, expiry, reqParams)
	if err != nil {
		return "", err
	}
	return presignedURL.String(), nil
}

// GetPresignedUploadURL génère une URL pour upload direct (browser -> MinIO)
func (m *MinIOService) GetPresignedUploadURL(ctx context.Context, bucketName, objectName string, expiry time.Duration) (string, error) {
	presignedURL, err := m.client.PresignedPutObject(ctx, bucketName, objectName, expiry)
	if err != nil {
		return "", err
	}
	return presignedURL.String(), nil
}

// DeleteObject supprime un fichier
func (m *MinIOService) DeleteObject(ctx context.Context, objectName string) error {
		bucketName := "java-courses"
	return m.client.RemoveObject(ctx, bucketName, objectName, minio.RemoveObjectOptions{})
}

// GetObject récupère un objet pour streaming
func (m *MinIOService) GetObject(ctx context.Context,bucketName, objectName string) (*minio.Object, error) {
	return m.client.GetObject(ctx, bucketName, objectName, minio.GetObjectOptions{})
}
