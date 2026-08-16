package models

type TreeNode struct {
	ID       string      `json:"id"`
	Name     string      `json:"name"`
	IsLeaf   bool        `json:"isLeaf"`
	Size     int64       `json:"size,omitempty"` // seulement pour les fichiers
	MimeType string      `json:"mimeType,omitempty"`
	MediaID  string      `json:"mediaId,omitempty"` // lien vers ta table media si applicable
	Children []*TreeNode `json:"children,omitempty"`
}
