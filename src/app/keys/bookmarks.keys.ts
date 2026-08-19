import type { Bookmark, FullBookmarkSettings } from "@app/types/bookmarks.types";
import { keysOf } from "@app/utils/object.utils";

export const fullBookmarkSettingsKeys = keysOf<FullBookmarkSettings>({
  isRss: true,
  rssMaxItems: true,
  rssCollapsed: true,
  rssDisplayType: true,
  rssShowDescription: true,
  rssShowImage: true,
  rssShowDate: true,
  rssImageSize: true,
});

export const bookmarkKeys = keysOf<Bookmark>({
  id: true,
  index: true,
  parentId: true,
  title: true,
  url: true,
  isRss: true,
  rssMaxItems: true,
  rssCollapsed: true,
  rssDisplayType: true,
  rssShowDescription: true,
  rssShowImage: true,
  rssShowDate: true,
  rssImageSize: true,
});
