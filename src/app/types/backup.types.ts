import type { BookmarkSettings } from "./bookmarks.types";
import type { ColumnSettings } from "./columns.types";
import type { ID } from "./common.types";
import type { GroupSettings } from "./groups.types";
import type { PageSettings } from "./pages.types";
import type { GlobalSettings, OverridesSettings } from "./settings.types";

interface BackupFolderEntry {
  id: ID;
  title: string;
  path: string[];
}

interface BackupBookmarkEntry {
  id: ID;
  url: string;
  title: string;
  path: string[];
}

export type BackupPageOverridesSettings = (BackupFolderEntry & { settings: PageSettings })[];
export type BackupColumnOverridesSettings = (BackupFolderEntry & { settings: ColumnSettings })[];
export type BackupGroupOverridesSettings = (BackupFolderEntry & { settings: GroupSettings })[];
export type BackupBookmarkOverridesSettings = (BackupBookmarkEntry & { settings: BookmarkSettings })[];

interface BackupOverridesSettings {
  pages: BackupPageOverridesSettings;
  columns: BackupColumnOverridesSettings;
  groups: BackupGroupOverridesSettings;
  bookmarks: BackupBookmarkOverridesSettings;
}

export interface BackupExport {
  globalSettings: GlobalSettings;
  overridesSettings: BackupOverridesSettings;
  settingsVersion: string;
}

export interface BackupImport {
  globalSettings: GlobalSettings;
  overridesSettings: OverridesSettings;
  settingsVersion: string;
}
