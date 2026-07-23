import type {
  BookmarkSettings,
  RssDisplayTypeOption,
  RssImageSize,
  RssImageSizeOption,
  RssSettings,
} from "@app/types/bookmarks.types";

export const DEFAULT_BOOKMARK_SETTINGS: BookmarkSettings = {
  isRss: false,
};

export const DEFAULT_RSS_SETTINGS: RssSettings = {
  rssMaxItems: 10,
  rssCollapsed: false,
  rssDisplayType: "list",
  rssShowDescription: false,
  rssShowImage: false,
  rssShowDate: false,
  rssImageSize: 128,
};

export const rssDisplayTypeOptions: RssDisplayTypeOption[] = [
  { label: "LIST", value: "list" },
  { label: "DETAILED_LIST", value: "detailed-list" },
  { label: "CARD", value: "card" },
  { label: "GRID", value: "grid" },
];

export const rssImageSizeOptions: RssImageSizeOption[] = [
  { label: "64x64", value: 64 },
  { label: "96x96", value: 96 },
  { label: "128x128", value: 128 },
  { label: "192x192", value: 192 },
  { label: "256x256", value: 256 },
];

export const rssGridSizeClasses: Record<RssImageSize, string> = {
  64: "grid grid-cols-[repeat(auto-fill,minmax(min(64px,100%),1fr))] gap-1 px-1",
  96: "grid grid-cols-[repeat(auto-fill,minmax(min(96px,100%),1fr))] gap-1 px-1",
  128: "grid grid-cols-[repeat(auto-fill,minmax(min(128px,100%),1fr))] gap-1 px-1",
  192: "grid grid-cols-[repeat(auto-fill,minmax(min(192px,100%),1fr))] gap-1 px-1",
  256: "grid grid-cols-[repeat(auto-fill,minmax(min(256px,100%),1fr))] gap-1 px-1",
};
