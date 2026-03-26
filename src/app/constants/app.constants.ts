import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import type { ColorPaletteOption, GlobalSettings, Language, LanguageOption } from "@app/types/settings";

export const SETTINGS_VERSION = 1;

export const APP_LANGUAGES: Language[] = ["en", "uk"];

export const APP_DEFAULT_LANGUAGE: Language = "en";

export const APP_COLOR_PALETTES: ColorPaletteOption[] = [
  { label: "Default", value: "default" },
  { label: "[Seasons] Spring", value: "spring" },
  { label: "[Seasons] Summer", value: "summer" },
  { label: "[Seasons] Autumn", value: "autumn" },
  { label: "[Seasons] Winter", value: "winter" },
  { label: "[Music] Rock", value: "rock" },
  { label: "[Music] Jpop", value: "jpop" },
  { label: "[Music] Jazz", value: "jazz" },
  { label: "[Music] Electronic", value: "electronic" },
  { label: "[Music] Classical", value: "classical" },
  { label: "[Music] Metal", value: "metal" },
  { label: "[Music] Reggae", value: "reggae" },
];

export const GLOBAL_SETTINGS: GlobalSettings = {
  theme: "auto",
  colorPalette: "default",
  language: "en",
  columnsCount: 4,
  pages: {},
  columns: {},
  groups: DEFAULT_GROUP_SETTINGS,
  bookmarks: {},
};

export const APP_LANGUAGES_WITH_LABEL: LanguageOption[] = [
  { label: "English", value: "en", img: "us.webp" },
  { label: "Ukrainian", value: "uk", img: "ua.webp" },
];
