export interface BookmarkNode {
  id: string;
  parentId: string | undefined;
  index: number | undefined;
  title: string;
  url: string;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface BookmarkSettings {
  // backgroundColor: string;
}

export interface Bookmark extends BookmarkNode, BookmarkSettings {}
