type Theme = "light" | "dark" | "auto";

// prettier-ignore
type Color = "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose" | "slate" | "gray" | "zinc" | "neutral" | "stone" | "taupe" | "mauve" | "mist" | "olive";
type LanguageCode = "en" | "uk";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface PageSettings {}
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ColumnSettings {}

type IconSize = 16 | 32 | 48 | 64 | 96 | 128 | 256;
type BookmarksDisplayType = "list" | "grid" | "cloud";
type BookmarksDisplayMode = "icon-only" | "title-only" | "icon-and-title";
interface GroupSettings {
  collapse: boolean;
  bookmarksIconSize: IconSize;
  bookmarksType: BookmarksDisplayType;
  bookmarksDisplayMode: BookmarksDisplayMode;
  isVisibleFolderIcon: boolean;
  isVisibleTotalBookmarks: boolean;
  isVisibleTotalBookmarksOnlyIfCollapse: boolean;
}

type RssDisplayType = "list" | "detailed-list" | "card" | "grid";
type RssImageSize = 64 | 96 | 128 | 192 | 256;
interface BookmarkSettings {
  isRss?: boolean;
}

interface RssSettings {
  rssMaxItems?: number;
  rssCollapsed?: boolean;
  rssDisplayType?: RssDisplayType;
  rssShowDescription?: boolean;
  rssShowImage?: boolean;
  rssShowDate?: boolean;
  rssImageSize?: RssImageSize;
}

type FullBookmarkSettings = BookmarkSettings & RssSettings;

interface GlobalSettingsV1 {
  theme: Theme;
  primaryColor: Color;
  accentColor: Color;
  language: LanguageCode;
  columnsCount: number;
  pages: PageSettings;
  columns: ColumnSettings;
  groups: GroupSettings;
  bookmarks: FullBookmarkSettings;
}

const DEFAULT_PAGE_SETTINGS: PageSettings = {};
const DEFAULT_GROUP_SETTINGS: GroupSettings = {
  collapse: false,
  bookmarksIconSize: 16,
  bookmarksType: "list",
  bookmarksDisplayMode: "icon-and-title",
  isVisibleFolderIcon: true,
  isVisibleTotalBookmarks: true,
  isVisibleTotalBookmarksOnlyIfCollapse: true,
};
const DEFAULT_BOOKMARK_SETTINGS: BookmarkSettings = {
  isRss: false,
};

export const GLOBAL_SETTINGS_DEFAULTS_V1: GlobalSettingsV1 = {
  theme: "auto",
  primaryColor: "slate",
  accentColor: "indigo",
  language: "en",
  columnsCount: 4,
  pages: DEFAULT_PAGE_SETTINGS,
  columns: {},
  groups: DEFAULT_GROUP_SETTINGS,
  bookmarks: DEFAULT_BOOKMARK_SETTINGS,
};
