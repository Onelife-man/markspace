import type { BookmarkSettings } from "../bookmarks";
import type { ColumnSettings } from "../columns";
import type { GroupSettings } from "../groups";
import type { PageSettings } from "../pages";

// export type Theme = "light" | "dark" | "auto";

// export type ColorScheme = "blue" | "green" | "purple" | "orange" | "red" | "pink";

// export type Language = "en" | "uk";

// export type PagesListDisplay = "horizontal-header" | "vertical-sidebar";

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface GlobalSettings {
  // theme: Theme;
  // colorScheme: ColorScheme;
  // language: Language;
  // pagesListDisplay: PagesListDisplay;
  // columnsCount: number;
  // fontFamily: string;
  // fontSize: number;
}

export interface DefaultSettings {
  pages: PageSettings;
  columns: ColumnSettings;
  groups: GroupSettings;
  bookmarks: BookmarkSettings;
}

export interface OverridesSettings {
  pages: Record<string, PageSettings>;
  columns: Record<string, ColumnSettings>;
  groups: Record<string, GroupSettings>;
  bookmarks: Record<string, BookmarkSettings>;
}

export interface AppSettings {
  global: GlobalSettings;
  default: DefaultSettings;
  overrides: OverridesSettings;
}
