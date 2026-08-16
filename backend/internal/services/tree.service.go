// services/tree_service.go
package services

import (
	"context"
	"sort"
	"strings"

	"github.com/minio/minio-go/v7"
	"github.com/scom/media-delivery/internal/models"
)

func (s *MinIOService) BuildTree(ctx context.Context, bucket string) (*models.TreeNode, error) {
	root := &models.TreeNode{ID: bucket, Name: bucket, IsLeaf: false}
	nodeIndex := map[string]*models.TreeNode{"": root}

	for obj := range s.client.ListObjects(ctx, bucket, minio.ListObjectsOptions{Recursive: true}) {
		if obj.Err != nil {
			return nil, obj.Err
		}
		insertPath(root, nodeIndex, obj.Key, obj.Size)
	}

	sortTree(root)
	return root, nil
}

func insertPath(root *models.TreeNode, index map[string]*models.TreeNode, key string, size int64) {
	parts := strings.Split(key, "/")
	currentPath := ""
	parent := root

	for i, part := range parts {
		if part == "" {
			continue
		}
		isLast := i == len(parts)-1
		newPath := currentPath + "/" + part

		node, exists := index[newPath]
		if !exists {
			node = &models.TreeNode{
				ID:     root.ID + newPath,
				Name:   part,
				IsLeaf: isLast,
			}
			if isLast {
				node.Size = size
			}
			parent.Children = append(parent.Children, node)
			index[newPath] = node
		}
		parent = node
		currentPath = newPath
	}
}

func sortTree(node *models.TreeNode) {
	sort.Slice(node.Children, func(i, j int) bool {
		a, b := node.Children[i], node.Children[j]
		if a.IsLeaf != b.IsLeaf {
			return !a.IsLeaf // dossiers avant fichiers
		}
		return a.Name < b.Name
	})
	for _, child := range node.Children {
		if !child.IsLeaf {
			sortTree(child)
		}
	}
}
