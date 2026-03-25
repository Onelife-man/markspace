import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import type { GlobalSettings, Language, LanguageOption } from "@app/types/settings";

export const SETTINGS_VERSION = 1;

export const APP_LANGUAGES: Language[] = ["en", "uk"];

export const APP_DEFAULT_LANGUAGE: Language = "en";

export const GLOBAL_SETTINGS: GlobalSettings = {
  theme: "auto",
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
