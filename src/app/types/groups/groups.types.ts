// export type IconSize = "size-1" | "size-2" | "size-3" | "size-4" | "size-5" | "size-6";
// export type BookmarksDisplayType = "list" | "grid" | "cloud";
// export type BookmarkDisplayMode = "icon-only" | "title-only" | "icon-and-title";

export interface GroupChild {
  id: string;
  type: "bookmark" | "group";
}

export interface GroupNode {
  id: string;
  parentId: string | undefined;
  index: number | undefined;
  title: string;
  childIds: GroupChild[];
}

export interface GroupSettings {
  collapse: boolean;
  // groupsFirst: boolean;
  // color: string;
  // bookmarksIconSize: IconSize;
  // bookmarksType: BookmarksDisplayType;
  // collapsedVisibleCount: number;
  // bookmarkDisplayMode: BookmarkDisplayMode;
  // isVisibleTotalBookmarks: boolean;
}

export interface Group extends GroupNode, GroupSettings {}
