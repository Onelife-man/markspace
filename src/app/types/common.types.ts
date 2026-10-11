import type { BookmarkNode } from "./bookmarks.types";
import type { ColumnNode } from "./columns.types";
import type { GroupNode } from "./groups.types";
import type { PageNode } from "./pages.types";

export type ID = string;

export type EntityType = "page" | "column" | "group" | "bookmark";

export interface EntityNodes {
  pagesNode: PageNode[];
  columnsNode: ColumnNode[];
  groupsNode: GroupNode[];
  bookmarksNode: BookmarkNode[];
}

export interface SelectedEntity {
  id: ID;
  type: EntityType;
  parentId: ID;
  parentType: EntityType;
}
