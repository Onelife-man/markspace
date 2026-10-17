import { Injectable } from "@angular/core";
import { SETTINGS_VERSION } from "@app/constants/app.constants";
import { MIGRATIONS } from "@app/migrations/migrations";
import type { StorageSnapshot } from "@app/types/migrations.types";
import type { GlobalSettings, OverridesSettings } from "@app/types/settings.types";
import { StorageKey } from "@app/types/storage.types";

@Injectable({
  providedIn: "root",
})
export class MigrationInitializerService {
  async runMigrationsIfNeeded(): Promise<void> {
    const savedVersion = await this.getSavedVersion();
    if (savedVersion === undefined) {
      console.info(`[Migration] Saved version not found. Skipping migrations...`);
      return;
    }
    if (savedVersion === SETTINGS_VERSION) {
      console.info(`[Migration] Settings are already at v${SETTINGS_VERSION}. Skipping migrations...`);
      return;
    }
    console.info(`[Migration] Saved version: ${savedVersion}, current: ${SETTINGS_VERSION}. Running migrations...`);
    let snapshot = await this.readSnapshot();
    const pendingMigrations = MIGRATIONS.filter(m => m.targetVersion > savedVersion);
    for (const migration of pendingMigrations) {
      console.info(`[Migration] Running migration to v${migration.targetVersion}: ${migration.description}`);
      snapshot = await migration.migrate({ snapshot });
    }
    await this.writeSnapshot(snapshot);
    await this.saveVersion({ version: SETTINGS_VERSION });
    console.info(`[Migration] Done. Settings are now at v${SETTINGS_VERSION}`);
  }

  private async getSavedVersion(): Promise<number | undefined> {
    const result = (await browser.storage.local.get(StorageKey.SETTINGS_VERSION)) as {
      [StorageKey.SETTINGS_VERSION]?: number;
    };
    return result[StorageKey.SETTINGS_VERSION];
  }

  private async saveVersion(payload: { version: number }): Promise<void> {
    await browser.storage.local.set({ [StorageKey.SETTINGS_VERSION]: payload.version });
  }

  private async readSnapshot(): Promise<StorageSnapshot> {
    const result = (await browser.storage.local.get([StorageKey.GLOBAL_SETTINGS, StorageKey.OVERRIDES_SETTINGS])) as {
      [StorageKey.GLOBAL_SETTINGS]?: GlobalSettings;
      [StorageKey.OVERRIDES_SETTINGS]?: OverridesSettings;
    };
    return {
      globalSettings: result[StorageKey.GLOBAL_SETTINGS] ?? null,
      overridesSettings: result[StorageKey.OVERRIDES_SETTINGS] ?? null,
    };
  }

  private async writeSnapshot(payload: StorageSnapshot): Promise<void> {
    await browser.storage.local.set({
      [StorageKey.GLOBAL_SETTINGS]: payload.globalSettings,
      [StorageKey.OVERRIDES_SETTINGS]: payload.overridesSettings,
    });
  }
}
