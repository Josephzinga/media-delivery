export interface TreeNodeData {
  id: string;
  name: string;
  isLeaf: boolean;
  size?: number;
  mimeType?: string;
  mediaId?: string;
  children?: TreeNodeData[];
}
