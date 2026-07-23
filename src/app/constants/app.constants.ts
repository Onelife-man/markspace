import { DEFAULT_BOOKMARK_SETTINGS } from "./bookmark.constants";
import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import { DEFAULT_PAGE_SETTINGS } from "./page.constants";
import type { ColorPaletteOption, GlobalSettings, Language, LanguageOption } from "@app/types/settings.types";

export const SETTINGS_VERSION = 1;

export const APP_LANGUAGES: Language[] = ["en", "uk"];

export const APP_DEFAULT_LANGUAGE: Language = "en";

export const APP_COLOR_PALETTES: ColorPaletteOption[] = [
  { label: "Default", value: "default" },
  { label: "Pink", value: "pink" },
  { label: "Gray", value: "gray" },
  { label: "Ocean", value: "ocean" },
  { label: "Forest", value: "forest" },
  { label: "Rose", value: "rose" },
  { label: "Sunset", value: "sunset" },
  { label: "Midnight", value: "midnight" },
  { label: "Earth", value: "earth" },
  { label: "Grape", value: "grape" },
];

export const GLOBAL_SETTINGS: GlobalSettings = {
  theme: "auto",
  colorPalette: "default",
  language: "en",
  columnsCount: 4,
  pages: DEFAULT_PAGE_SETTINGS,
  columns: {},
  groups: DEFAULT_GROUP_SETTINGS,
  bookmarks: DEFAULT_BOOKMARK_SETTINGS,
};

export const APP_LANGUAGES_WITH_LABEL: LanguageOption[] = [
  { label: "ENGLISH", value: "en", img: "us.webp" },
  { label: "UKRAINIAN", value: "uk", img: "ua.webp" },
];
