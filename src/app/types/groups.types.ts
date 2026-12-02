import type { Color } from "./settings.types";

export type IconSize = 16 | 32 | 48 | 64 | 96 | 128 | 256;
export type BookmarksDisplayType = "list" | "grid" | "cloud";
export type BookmarksDisplayMode = "icon-only" | "title-only" | "icon-and-title";

export interface GroupChild {
  id: string;
  type: "bookmark" | "group";
}

export interface GroupNode {
  id: string;
  parentId: string;
  index: number;
  title: string;
  childIds: GroupChild[];
}

export interface GroupSettings {
  collapse: boolean;
  // groupsFirst: boolean;
  color?: Color;
  bookmarksIconSize: IconSize;
  bookmarksType: BookmarksDisplayType;
  // collapsedVisibleCount: number;
  bookmarksDisplayMode: BookmarksDisplayMode;
  isVisibleFolderIcon: boolean;
  isVisibleTotalBookmarks: boolean;
  isVisibleTotalBookmarksOnlyIfCollapse: boolean;
}

export type Group = GroupNode & GroupSettings;

export interface GroupSizeOptions {
  label: string;
  value: IconSize;
}

export interface GroupTypeOptions {
  label: string;
  value: BookmarksDisplayType;
}

export interface GroupDisplayModeOptions {
  label: string;
  value: BookmarksDisplayMode;
}

export interface ColorOption {
  value: Color;
  label: string;
}
