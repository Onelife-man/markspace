import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import type { GlobalSettings, Language } from "@app/types/settings";

export const APP_LANGUAGES: Language[] = ["en", "uk"];

export const GLOBAL_SETTINGS: GlobalSettings = {
  language: "en",
  pages: {},
  columns: {},
  groups: DEFAULT_GROUP_SETTINGS,
  bookmarks: {},
};
