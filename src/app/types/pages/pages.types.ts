export interface PageNode {
  id: string;
  parentId: string;
  index: number;
  title: string;
  columnsIds: string[];
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PageSettings {
  // backgroundColor: string;
}

export interface Page extends PageNode, PageSettings {}
