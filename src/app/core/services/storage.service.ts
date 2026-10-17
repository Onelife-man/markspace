import { Injectable } from "@angular/core";
import { APP_LANGUAGES, GLOBAL_SETTINGS, SETTINGS_VERSION } from "@app/constants/app.constants";
import type { FullBookmarkSettings } from "@app/types/bookmarks.types";
import type { GroupSettings } from "@app/types/groups.types";
import type { PageSettings } from "@app/types/pages.types";
import type {
  BookmarksOverrideSettings,
  GlobalSettings,
  GroupsOverrideSettings,
  OverridesSettings,
  PagesOverrideSettings,
} from "@app/types/settings.types";
import { StorageKey } from "@app/types/storage.types";

@Injectable({
  providedIn: "root",
})
export class StorageService {
  //! ============================================================================
  //! GLOBAL SETTINGS
  //! ============================================================================

  /**
   * Get all global settings
   */
  public async getGlobalSettings(): Promise<GlobalSettings> {
    const result = (await browser.storage.local.get(StorageKey.GLOBAL_SETTINGS)) as {
      [StorageKey.GLOBAL_SETTINGS]?: GlobalSettings;
    };

    const globalSettings = result[StorageKey.GLOBAL_SETTINGS];

    if (globalSettings) {
      return globalSettings;
    }

    const settings = await this.buildInitialGlobalSettings();
    await browser.storage.local.set({
      [StorageKey.GLOBAL_SETTINGS]: settings,
      [StorageKey.SETTINGS_VERSION]: SETTINGS_VERSION,
    });
    return settings;
  }

  /**
   * Build initial global settings
   */
  public async buildInitialGlobalSettings(): Promise<GlobalSettings> {
    const settings = { ...GLOBAL_SETTINGS };
    const acceptLanguages = await browser.i18n.getAcceptLanguages();

    const appLanguagesMap = new Map(APP_LANGUAGES.map(lang => [lang.code.toLowerCase(), lang.code]));

    for (const acceptLanguage of acceptLanguages) {
      const normalizedLanguage = acceptLanguage.toLowerCase().replace(/_/g, "-");
      const languageCode = normalizedLanguage.split("-")[0];
      const appLanguage = appLanguagesMap.get(normalizedLanguage) ?? appLanguagesMap.get(languageCode);
      if (appLanguage) {
        settings.language = appLanguage;
        break;
      }
    }

    return settings;
  }

  /**
   * Save global settings
   */
  public async setGlobalSettings(payload: { settings: GlobalSettings }): Promise<void> {
    await browser.storage.local.set({
      [StorageKey.GLOBAL_SETTINGS]: payload.settings,
    });
  }

  /**
   * Update global settings
   */
  public async updateGlobalSettings(payload: { settings: Partial<GlobalSettings> }): Promise<void> {
    const currentSettings = await this.getGlobalSettings();
    const updatedSettings = {
      ...currentSettings,
      ...payload.settings,
    };
    await this.setGlobalSettings({ settings: updatedSettings });
  }

  // ============================================================================
  // GLOBAL SETTINGS - PAGES
  // ============================================================================

  /**
   * Get default settings for pages
   */
  public async getDefaultPageSettings(): Promise<PageSettings> {
    const globalSettings = await this.getGlobalSettings();
    return globalSettings.pages;
  }

  // ============================================================================
  // GLOBAL SETTINGS - GROUPS
  // ============================================================================

  /**
   * Get default settings for groups
   */
  public async getDefaultGroupSettings(): Promise<GroupSettings> {
    const globalSettings = await this.getGlobalSettings();
    return globalSettings.groups;
  }

  // ============================================================================
  // GLOBAL SETTINGS - BOOKMARKS
  // ============================================================================

  /**
   * Get default settings for bookmarks
   */

  public async getDefaultBookmarkSettings(): Promise<FullBookmarkSettings> {
    const globalSettings = await this.getGlobalSettings();
    return globalSettings.bookmarks;
  }

  //! ============================================================================
  //! OVERRIDES SETTINGS
  //! ============================================================================

  /**
   * Get all overrides settings
   */
  public async getOverridesSettings(): Promise<OverridesSettings> {
    const result = (await browser.storage.local.get(StorageKey.OVERRIDES_SETTINGS)) as {
      [StorageKey.OVERRIDES_SETTINGS]?: OverridesSettings;
    };
    return result[StorageKey.OVERRIDES_SETTINGS] ?? { pages: {}, columns: {}, groups: {}, bookmarks: {} };
  }

  /**
   * Save overrides settings
   */
  public async setOverridesSettings(payload: { settings: OverridesSettings }): Promise<void> {
    await browser.storage.local.set({
      [StorageKey.OVERRIDES_SETTINGS]: payload.settings,
    });
  }

  /**
   * Remove overrides settings
   */
  public async removeOverrides(payload: {
    pageIds?: string[];
    columnIds?: string[];
    groupIds?: string[];
    bookmarkIds?: string[];
  }): Promise<void> {
    const overridesSettings = await this.getOverridesSettings();

    payload.pageIds?.forEach(pageId => delete overridesSettings.pages[pageId]);
    payload.columnIds?.forEach(columnId => delete overridesSettings.columns[columnId]);
    payload.groupIds?.forEach(groupId => delete overridesSettings.groups[groupId]);
    payload.bookmarkIds?.forEach(bookmarkId => delete overridesSettings.bookmarks[bookmarkId]);

    await this.setOverridesSettings({ settings: overridesSettings });
  }

  // ============================================================================
  // OVERRIDES SETTINGS - PAGES
  // ============================================================================

  /**
   * Get all setting overrides for pages
   */
  public async getPagesOverrides(): Promise<PagesOverrideSettings> {
    const overridesSettings = await this.getOverridesSettings();
    return overridesSettings.pages ?? {};
  }

  /**
   * Update settings for a specific page
   */
  public async updatePageOverride(payload: { pageId: string; settings: Partial<PageSettings> }): Promise<void> {
    const overridesSettings = await this.getOverridesSettings();
    overridesSettings.pages[payload.pageId] = {
      ...overridesSettings.pages[payload.pageId],
      ...payload.settings,
    };
    await this.setOverridesSettings({ settings: overridesSettings });
  }

  // ============================================================================
  // OVERRIDES SETTINGS - GROUPS
  // ============================================================================

  /**
   * Get all setting overrides for groups
   */
  public async getGroupsOverrides(): Promise<GroupsOverrideSettings> {
    const overridesSettings = await this.getOverridesSettings();
    return overridesSettings.groups ?? {};
  }

  /**
   * Update settings for a specific group
   */
  public async updateGroupOverride(payload: { groupId: string; settings: Partial<GroupSettings> }): Promise<void> {
    const overridesSettings = await this.getOverridesSettings();
    overridesSettings.groups[payload.groupId] = {
      ...overridesSettings.groups[payload.groupId],
      ...payload.settings,
    };
    await this.setOverridesSettings({ settings: overridesSettings });
  }

  // ============================================================================
  // OVERRIDES SETTINGS - BOOKMARKS
  // ============================================================================

  /**
   * Get all setting overrides for bookmarks
   */
  public async getBookmarksOverrides(): Promise<BookmarksOverrideSettings> {
    const overridesSettings = await this.getOverridesSettings();
    return overridesSettings.bookmarks ?? {};
  }

  /**
   * Update settings for a specific group
   */
  public async updateBookmarkOverride(payload: {
    bookmarkId: string;
    settings: Partial<FullBookmarkSettings>;
  }): Promise<void> {
    const overridesSettings = await this.getOverridesSettings();
    overridesSettings.bookmarks[payload.bookmarkId] = {
      ...overridesSettings.bookmarks[payload.bookmarkId],
      ...payload.settings,
    };
    await this.setOverridesSettings({ settings: overridesSettings });
  }

  /**
   * Delete settings for a specific bookmark
   */
  public async removeBookmarkOverride(payload: { bookmarkId: string }): Promise<void> {
    const overridesSettings = await this.getOverridesSettings();
    const deleted = delete overridesSettings.bookmarks[payload.bookmarkId];
    if (deleted) {
      await this.setOverridesSettings({ settings: overridesSettings });
    }
  }

  // ============================================================================
  // DEMO STRUCTURE
  // ============================================================================

  public async getIsDemoStructureSeeded(): Promise<boolean> {
    const result = await browser.storage.local.get(StorageKey.DEMO_SEEDED_KEY);
    return Boolean(result[StorageKey.DEMO_SEEDED_KEY]);
  }

  public async setIsDemoStructureSeeded(): Promise<void> {
    await browser.storage.local.set({ [StorageKey.DEMO_SEEDED_KEY]: true });
  }
}
