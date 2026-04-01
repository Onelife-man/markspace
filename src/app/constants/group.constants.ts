import type { GroupDisplayModeOptions, GroupSettings, GroupSizeOptions, GroupTypeOptions } from "@app/types/groups";

export const BOOKMARKS_ICON_SIZE_OPTIONS: GroupSizeOptions[] = [
  { label: "16x16", value: 16 },
  { label: "32x32", value: 32 },
  { label: "48x48", value: 48 },
  { label: "64x64", value: 64 },
  { label: "96x96", value: 96 },
  { label: "128x128", value: 128 },
  { label: "256x256", value: 256 },
];
export const BOOKMARKS_DISPLAY_TYPE_OPTIONS: GroupTypeOptions[] = [
  { label: "List", value: "list" },
  { label: "Grid", value: "grid" },
  { label: "Cloud", value: "cloud" },
];
export const BOOKMARKS_DISPLAY_MODE_OPTIONS: GroupDisplayModeOptions[] = [
  { label: "Icon and Title", value: "icon-and-title" },
  { label: "Icon Only", value: "icon-only" },
  { label: "Title Only", value: "title-only" },
];

export const DEFAULT_GROUP_SETTINGS: GroupSettings = {
  collapse: false,
  bookmarksIconSize: 16,
  bookmarksType: "list",
  bookmarksDisplayMode: "icon-and-title",
  isVisibleFolderIcon: true,
  isVisibleTotalBookmarks: true,
  isVisibleTotalBookmarksOnlyIfCollapse: true,
};
