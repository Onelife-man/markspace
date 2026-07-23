import type { Bookmark } from "./bookmarks.types";
import type { EntityType } from "./common.types";
import type { GroupChild } from "./groups.types";
import type { RssItem } from "./rss.types";
import type { LucideIcon } from "@lucide/angular";

export interface BookmarkPayload {
  bookmark: Bookmark;
  parentType: EntityType;
}

export interface RssPayload {
  rss: RssItem;
}

export interface GroupPayload {
  id: string;
  parentId: string;
  index: number;
  title: string;
  entityType: EntityType;
  parentType: EntityType;
  childIds: GroupChild[];
}

export interface ColumnPayload {
  id: string;
  index: number;
  entityType: EntityType;
  parentType: EntityType;
  groupsIds: string[];
}

export interface PagePayload {
  id: string;
  parentId: string;
  index: number;
  title: string;
}

export interface ContextMenuPayloadMap {
  page: PagePayload;
  column: ColumnPayload;
  group: GroupPayload;
  bookmark: BookmarkPayload;
  rss: RssPayload;
}
export interface ContextMenuItem<T extends ContextMenuTarget> {
  icon?: LucideIcon;
  key: string;
  action: (payload: ContextMenuPayloadMap[T]) => void;
}

export type ContextMenuSection<T extends ContextMenuTarget> = ContextMenuItem<T>[];

export type ContextMenuTarget = keyof ContextMenuPayloadMap;

export type ContextMenuConfig = {
  [T in ContextMenuTarget]: () => Promise<ContextMenuSection<T>[]>;
};
