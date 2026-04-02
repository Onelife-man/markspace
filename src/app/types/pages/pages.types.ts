export interface PageNode {
  id: string;
  parentId: string;
  index: number;
  title: string;
  columnsIds: string[];
}

export interface PageSettings {
  // backgroundColor: string;
  columnsCount: number;
}

export interface Page extends PageNode, PageSettings {}
