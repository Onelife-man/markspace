import { Injectable } from "@angular/core";
import { GroupSettings } from "@app/types/groups";
import { AppSettings } from "@app/types/settings";
import { StorageData, StorageKey } from "@app/types/storage";
import { DEFAULT_APP_SETTINGS } from "src/app/constants";

@Injectable({
  providedIn: "root",
})
export class StorageService {
  // ============================================================================
  // APP SETTINGS - ROOT
  // ============================================================================

  /**
   * Get all app settings
   */
  public async getAppSettings(): Promise<AppSettings> {
    const result = (await browser.storage.local.get(StorageKey.APP_SETTINGS)) as StorageData;

    return result.appSettings ?? DEFAULT_APP_SETTINGS;
  }

  /**
   * Save all app settings
   */
  public async setAppSettings(settings: AppSettings): Promise<void> {
    await browser.storage.local.set({
      [StorageKey.APP_SETTINGS]: settings,
    });
  }

  // ============================================================================
  // DEFAULT SETTINGS
  // ============================================================================

  /**
   * Get default settings for groups
   */
  public async getDefaultGroupSettings(): Promise<GroupSettings> {
    const appSettings = await this.getAppSettings();
    return appSettings.default.groups;
  }

  // ============================================================================
  // OVERRIDES - GROUPS
  // ============================================================================

  /**
   * Get all setting overrides for groups
   */
  public async getGroupsOverrides() {
    const appSettings = await this.getAppSettings();
    return appSettings.overrides.groups;
  }

  /**
   * Update settings for a specific group
   */
  public async updateGroupOverride(payload: { groupId: string; settings: Partial<GroupSettings> }) {
    const appSettings = await this.getAppSettings();
    appSettings.overrides.groups[payload.groupId] = {
      ...appSettings.overrides.groups[payload.groupId],
      ...payload.settings,
    };
    return this.setAppSettings(appSettings);
  }
}
