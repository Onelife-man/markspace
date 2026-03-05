import { Injectable } from "@angular/core";
import { APP_LANGUAGES, GLOBAL_SETTINGS } from "@app/constants";
import type { GroupSettings } from "@app/types/groups";
import type { GlobalSettings, GroupsOverrideSettings, Language, OverridesSettings } from "@app/types/settings";
import { StorageKey } from "@app/types/storage";

@Injectable({
  providedIn: "root",
})
export class StorageService {
  // ============================================================================
  // GLOBAL SETTINGS
  // ============================================================================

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

    const settings = { ...GLOBAL_SETTINGS };
    const browserLanguage = browser.i18n.getUILanguage() as Language;

    if (APP_LANGUAGES.includes(browserLanguage)) {
      settings.language = browserLanguage;
    }

    await this.setGlobalSettings({ settings });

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

  public async updateGlobalSettings(payload: { settings: Partial<GlobalSettings> }): Promise<void> {
    const currentSettings = await this.getGlobalSettings();
    const updatedSettings = {
      ...currentSettings,
      ...payload.settings,
    };
    await this.setGlobalSettings({ settings: updatedSettings });
  }

  /**
   * Get default settings for groups
   */
  public async getDefaultGroupSettings(): Promise<GroupSettings> {
    const globalSettings = await this.getGlobalSettings();
    return globalSettings.groups;
  }

  // ============================================================================
  // OVERRIDES - GROUPS
  // ============================================================================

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

  /**
   * Delete settings for a specific group
   */
  public async deleteGroupOverride(payload: { groupId: string }): Promise<void> {
    const overridesSettings = await this.getOverridesSettings();
    delete overridesSettings.groups[payload.groupId];
    await this.setOverridesSettings({ settings: overridesSettings });
  }
}
