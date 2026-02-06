export interface ColumnNode {
  id: string;
  parentId: string | undefined;
  index: number | undefined;
  groupsIds: string[];
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ColumnSettings {}

export interface Column extends ColumnNode, ColumnSettings {}
