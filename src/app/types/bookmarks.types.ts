export type RssDisplayType = "list" | "detailed-list" | "card" | "grid";
export type RssImageSize = 64 | 96 | 128 | 192 | 256;

export interface RssDisplayTypeOption {
  label: string;
  value: RssDisplayType;
}

export interface RssImageSizeOption {
  label: string;
  value: RssImageSize;
}

export interface BookmarkNode {
  id: string;
  parentId: string;
  index: number;
  title: string;
  url: string;
}

export interface BookmarkSettings {
  // backgroundColor: string;
  isRss?: boolean;
}

export interface RssSettings {
  rssMaxItems?: number;
  rssCollapsed?: boolean;
  rssDisplayType?: RssDisplayType;
  rssShowDescription?: boolean;
  rssShowImage?: boolean;
  rssShowDate?: boolean;
  rssImageSize?: RssImageSize;
}

export type FullBookmarkSettings = BookmarkSettings & RssSettings;

export type Bookmark = BookmarkNode & FullBookmarkSettings;
