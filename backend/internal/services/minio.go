package services

import (
	"context"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/scom/media-delivery/internal/config"
	"github.com/scom/media-delivery/pkg/errors"
)

type MinIOService struct {
	client  *minio.Client
	buckets *[]string
}

type ChildNode struct {
	ID       string `json:"id"` // bucket::prefix complet, sert de clé unique
	Name     string `json:"name"`
	Prefix   string `json:"prefix"` // prefix à repasser pour charger CE noeud
	IsLeaf   bool   `json:"isLeaf"`
	Size     int64  `json:"size,omitempty"`
	MimeType string `json:"mimeType,omitempty"`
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

// ListChildren retourne uniquement le niveau immédiat sous `prefix`
func (s *MinIOService) ListChildren(ctx context.Context, bucket, prefix string) ([]ChildNode, error) {
	var children []ChildNode

	opts := minio.ListObjectsOptions{
		Prefix:    prefix,
		Recursive: false, // clé : un seul niveau
	}

	for obj := range s.client.ListObjects(ctx, bucket, opts) {
		if obj.Err != nil {
			return nil, obj.Err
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
		})
	}
	return children, nil
}

// DeleteObject supprime un fichier
func (m *MinIOService) DeleteObject(ctx context.Context, objectName string) error {
	bucketName := "java-courses"
	return m.client.RemoveObject(ctx, bucketName, objectName, minio.RemoveObjectOptions{})
}

// GetObject récupère un objet pour streaming
func (m *MinIOService) GetObject(ctx context.Context, bucketName, objectName string) (*minio.Object, error) {
	return m.client.GetObject(ctx, bucketName, objectName, minio.GetObjectOptions{})
}

func (m *MinIOService) ListObjects(ctx context.Context, bucket, prefix string) ([]minio.ObjectInfo, error) {
	var objects []minio.ObjectInfo
	var opts minio.ListObjectsOptions
	if prefix != "" {
		opts = minio.ListObjectsOptions{
			Prefix:    prefix, // ex: "task/" pour lister dans ce "dossier"
			Recursive: false,  // false = simule les dossiers (retourne les "sous-dossiers" comme des CommonPrefixes)
		}
	}

	for obj := range m.client.ListObjects(ctx, bucket, opts) {
		if obj.Err != nil {
			return nil, obj.Err
		}
		objects = append(objects, obj)
	}
	return objects, nil
}

func (s *MinIOService) ListBuckets(ctx context.Context) ([]minio.BucketInfo, error) {
	buckets, err := s.client.ListBuckets(ctx)
	if err != nil {
		return nil, errors.NewInternal("Erreur lors de lecture des buckets.", err)
	}
	return buckets, nil
}
