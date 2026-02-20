import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import type { GlobalSettings, Language } from "@app/types/settings";

export const APP_LANGUAGES: Language[] = ["en", "uk"];

export const APP_DEFAULT_LANGUAGE: Language = "en";

export const GLOBAL_SETTINGS: GlobalSettings = {
  theme: "auto",
  language: "en",
  pages: {},
  columns: {},
  groups: DEFAULT_GROUP_SETTINGS,
  bookmarks: {},
};

export const APP_LANGUAGES_WITH_LABEL: { label: string; value: Language }[] = [
  { label: "English", value: "en" },
  { label: "Українська", value: "uk" },
];
