import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import { AppSettings } from "@app/types/settings";

export const DEFAULT_APP_SETTINGS: AppSettings = {
  global: {},
  default: {
    pages: {},
    columns: {},
    groups: DEFAULT_GROUP_SETTINGS,
    bookmarks: {},
  },
  overrides: {
    pages: {},
    columns: {},
    groups: {},
    bookmarks: {},
  },
};
