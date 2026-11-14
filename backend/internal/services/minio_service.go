package services

import (
	"context"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/internal/models"
	"github.com/scom/media-delivery/internal/repository"
	"github.com/scom/media-delivery/pkg/errors"
)

type MinIOService struct {
	client    *minio.Client
	buckets   *[]string
	mediaRepo *repository.MediaRepository
}

type ChildNode struct {
	ID           string        `json:"id"` // bucket::prefix complet, sert de clé unique
	Name         string        `json:"name"`
	Prefix       string        `json:"prefix"` // prefix à repasser pour charger CE noeud
	IsLeaf       bool          `json:"isLeaf"`
	Size         int64         `json:"size,omitempty"`
	MimeType     string        `json:"mimeType,omitempty"`
	LastModified time.Time     `json:"last_modified"`
	Media        *models.Media `json:"media" binding:"omitempty"`
}

func NewMinIO(cfg config.MinIOConfig, mediaRepo *repository.MediaRepository) *MinIOService {
	client, err := minio.New(cfg.Endpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(cfg.AccessKey, cfg.SecretKey, ""),
		Secure: cfg.UseSSL,
	})
	if err != nil {
		log.Fatalf("❌ MinIO connexion échouée: %v", err)
	}

	// Vérifier bucket
	//ctx := context.Background()
	//var exists bool
	/*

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
			}*/

	log.Println("✅ MinIO connecté")
	return &MinIOService{client: client, buckets: cfg.Buckets, mediaRepo: mediaRepo}
}

func (s *MinIOService) StatObject(ctx context.Context, bucket, prefix string) (minio.ObjectInfo, error) {
	return s.client.StatObject(ctx, bucket, prefix, minio.StatObjectOptions{})
}

// UploadFile upload un fichier vers MinIO
func (m *MinIOService) UploadFile(ctx context.Context, bucketName, objectName string, filePath string, size int64, contentType string) (string, error) {
	var uploadInfo minio.UploadInfo
	var err error

	opts := minio.PutObjectOptions{ContentType: contentType}

	uploadInfo, err = m.client.FPutObject(ctx, bucketName, objectName, filePath, opts)

	if err != nil {
		return "", err
	}

	return uploadInfo.Location, nil
}

// GetPresignedURL génère une URL présignée pour téléchargement direct
func (m *MinIOService) GetPresignedURL(ctx context.Context, bucketName, key string, expiry time.Duration) (string, error) {
	reqParams := make(map[string][]string)
	reqParams["response-content-disposition"] = []string{fmt.Sprintf("attachment; filename=%s", key)}

	presignedURL, err := m.client.PresignedGetObject(ctx, bucketName, key, expiry, nil)
	if err != nil {
		return "", err
	}
	return presignedURL.String(), nil
}

func (s *MinIOService) PresignedGet(ctx context.Context, bucket, key string, expiry time.Duration) (string, error) {
	url, err := s.client.PresignedGetObject(ctx, bucket, key, expiry, nil)
	if err != nil {
		return "", err
	}
	return url.String(), nil
}

// DownloadToTemp télécharge un objet MinIO vers un fichier temporaire local
// (nécessaire pour que ffmpeg puisse le lire — ffmpeg ne parle pas S3 nativement)
func (s *MinIOService) DownloadToTemp(ctx context.Context, bucket, key string) (string, error) {
	obj, err := s.client.GetObject(ctx, bucket, key, minio.GetObjectOptions{})
	if err != nil {
		return "", err
	}
	defer obj.Close()

	tmp, err := os.CreateTemp("", "import-*"+filepath.Ext(key))
	if err != nil {
		return "", err
	}
	defer tmp.Close()

	if _, err := io.Copy(tmp, obj); err != nil {
		os.Remove(tmp.Name())
		return "", err
	}
	return tmp.Name(), nil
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

func (s *MinIOService) ListObjects(ctx context.Context, bucket, prefix string, recursive bool) ([]ChildNode, error) {
	var children []ChildNode

	opts := minio.ListObjectsOptions{
		Prefix:    prefix,
		Recursive: recursive, // clé : un seul niveau
	}

	for obj := range s.client.ListObjects(ctx, bucket, opts) {
		if obj.Err != nil {
			return nil, obj.Err
		}

		media, err := s.mediaRepo.FindByObjectKey(ctx, bucket, obj.Key)
		if err != nil {
			continue
		}

		isDir := strings.HasSuffix(obj.Key, "/")
		name := strings.TrimSuffix(obj.Key, "/")
		name = name[strings.LastIndex(name, "/")+1:]

		children = append(children, ChildNode{
			ID:       bucket + "::" + obj.Key,
			Name:     name,
			Prefix:   obj.Key,
			IsLeaf:   !isDir,
			Size:     obj.Size,
			MimeType: obj.ContentType,
			Media:    media,
		})
	}
	return children, nil
}

func (s *MinIOService) ListBuckets(ctx context.Context) ([]minio.BucketInfo, error) {
	buckets, err := s.client.ListBuckets(ctx)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de lecture des buckets.", err)
	}
	return buckets, nil
}
