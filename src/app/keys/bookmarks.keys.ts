import type { FullBookmarkSettings } from "@app/types/bookmarks.types";
import { keysOf } from "@app/utils";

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
