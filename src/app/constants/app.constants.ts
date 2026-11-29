import { DEFAULT_BOOKMARK_SETTINGS } from "./bookmark.constants";
import { DEFAULT_GROUP_SETTINGS } from "./group.constants";
import { DEFAULT_PAGE_SETTINGS } from "./page.constants";
import type { ColorPaletteOption, GlobalSettings, LanguageCode, LanguageCodeItem } from "@app/types/settings.types";

export const APP_MAIL = "markspace.feedback@protonmail.com";
export const APP_GITHUB = "https://github.com/Onelife-man/markspace";

export const SETTINGS_VERSION = 1;

export const APP_DEFAULT_LANGUAGE: LanguageCode = "en";

export const APP_COLORS: ColorPaletteOption[] = [
  { label: "COLOR.AMBER", value: "amber" },
  { label: "COLOR.BLUE", value: "blue" },
  { label: "COLOR.CYAN", value: "cyan" },
  { label: "COLOR.EMERALD", value: "emerald" },
  { label: "COLOR.FUCHSIA", value: "fuchsia" },
  { label: "COLOR.GRAY", value: "gray" },
  { label: "COLOR.GREEN", value: "green" },
  { label: "COLOR.INDIGO", value: "indigo" },
  { label: "COLOR.LIME", value: "lime" },
  { label: "COLOR.MAUVE", value: "mauve" },
  { label: "COLOR.MIST", value: "mist" },
  { label: "COLOR.NEUTRAL", value: "neutral" },
  { label: "COLOR.OLIVE", value: "olive" },
  { label: "COLOR.ORANGE", value: "orange" },
  { label: "COLOR.PINK", value: "pink" },
  { label: "COLOR.PURPLE", value: "purple" },
  { label: "COLOR.RED", value: "red" },
  { label: "COLOR.ROSE", value: "rose" },
  { label: "COLOR.SKY", value: "sky" },
  { label: "COLOR.SLATE", value: "slate" },
  { label: "COLOR.STONE", value: "stone" },
  { label: "COLOR.TAUPE", value: "taupe" },
  { label: "COLOR.TEAL", value: "teal" },
  { label: "COLOR.VIOLET", value: "violet" },
  { label: "COLOR.YELLOW", value: "yellow" },
  { label: "COLOR.ZINC", value: "zinc" },
];

export const GLOBAL_SETTINGS: GlobalSettings = {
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

export const APP_LANGUAGES: LanguageCodeItem[] = [
  { code: "en", nameNative: "English", nameEn: "English", direction: "ltr" },
  { code: "ro", nameNative: "Română", nameEn: "Romanian", direction: "ltr" },
  { code: "uk", nameNative: "Українська", nameEn: "Ukrainian", direction: "ltr" },
];
