import type { BookmarkNode } from "../bookmarks";
import type { ColumnNode } from "../columns";
import type { GroupNode } from "../groups";
import type { PageNode } from "../pages";

export type ID = string;

export type EntityType = "page" | "column" | "group" | "bookmark";

export interface EntityNodes {
  pagesNode: PageNode[];
  columnsNode: ColumnNode[];
  groupsNode: GroupNode[];
  bookmarksNode: BookmarkNode[];
}
