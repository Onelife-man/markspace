import type { GroupChild } from "../groups";
import type { LucideIconData } from "lucide-angular";

export interface BookmarkPayload {
  id: string;
  // parentId: string;
  // index: number;
  title: string;
  url: string;
}

export interface GroupPayload {
  id: string;
  parentId: string;
  index: number;
  title: string;
  childIds: GroupChild[];
}

export interface ColumnPayload {
  id: string;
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
}
export interface ContextMenuItem<T extends ContextMenuTarget> {
  icon?: LucideIconData;
  key: string;
  action: (payload: ContextMenuPayloadMap[T]) => void;
}

export type ContextMenuSection<T extends ContextMenuTarget> = ContextMenuItem<T>[];

export type ContextMenuTarget = keyof ContextMenuPayloadMap;

export type ContextMenuConfig = {
  [T in ContextMenuTarget]: () => Promise<ContextMenuSection<T>[]>;
};
