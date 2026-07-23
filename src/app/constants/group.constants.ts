import type {
  GroupDisplayModeOptions,
  GroupSettings,
  GroupSizeOptions,
  GroupTypeOptions,
  IconSize,
} from "@app/types/groups.types";

export const bookmarkSizeClasses: Record<IconSize, string> = {
  16: "grid grid-cols-[repeat(auto-fill,minmax(min(60px,100%),1fr))] gap-1",
  32: "grid grid-cols-[repeat(auto-fill,minmax(min(60px,100%),1fr))] gap-1",
  48: "grid grid-cols-[repeat(auto-fill,minmax(min(60px,100%),1fr))] gap-1",
  64: "grid grid-cols-[repeat(auto-fill,minmax(min(64px,100%),1fr))] gap-1",
  96: "grid grid-cols-[repeat(auto-fill,minmax(min(96px,100%),1fr))] gap-1",
  128: "grid grid-cols-[repeat(auto-fill,minmax(min(128px,100%),1fr))] gap-1",
  256: "grid grid-cols-[repeat(auto-fill,minmax(min(256px,100%),1fr))] gap-1",
};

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
  { label: "DISPLAY_TYPE.LIST", value: "list" },
  { label: "DISPLAY_TYPE.GRID", value: "grid" },
  { label: "DISPLAY_TYPE.CLOUD", value: "cloud" },
];
export const BOOKMARKS_DISPLAY_MODE_OPTIONS: GroupDisplayModeOptions[] = [
  { label: "DISPLAY_MODE.ICON_TITLE", value: "icon-and-title" },
  { label: "DISPLAY_MODE.ICON", value: "icon-only" },
  { label: "DISPLAY_MODE.TITLE", value: "title-only" },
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
