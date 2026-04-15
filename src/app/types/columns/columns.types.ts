export interface ColumnNode {
  id: string;
  parentId: string;
  index: number;
  groupsIds: string[];
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ColumnSettings {}

export interface Column extends ColumnNode, ColumnSettings {}
