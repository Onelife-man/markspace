import { GLOBAL_SETTINGS } from "@app/constants/app.constants";
import type { Migration, StorageSnapshot } from "@app/types/migrations.types";
import {
  type BookmarksOverrideSettings,
  type ColumnsOverrideSettings,
  type GlobalSettings,
  type GroupsOverrideSettings,
  type OverridesSettings,
  type PagesOverrideSettings,
} from "@app/types/settings.types";

function deepMergeWithDefaults<T extends object>(payload: { defaults: T; saved: unknown }): T {
  const { defaults, saved } = payload;
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
    return { ...defaults };
  }

  const result = { ...defaults };

  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const savedValue = (saved as Record<string, unknown>)[key as string];
    if (savedValue === undefined) {
      continue;
    }

    const defaultValue = defaults[key];
    if (
      defaultValue !== null &&
      typeof defaultValue === "object" &&
      !Array.isArray(defaultValue) &&
      savedValue !== null &&
      typeof savedValue === "object" &&
      !Array.isArray(savedValue)
    ) {
      result[key] = deepMergeWithDefaults({ defaults: defaultValue, saved: savedValue });
    } else {
      result[key] = savedValue as T[keyof T];
    }
  }

  return result;
}

export const migration1: Migration = {
  targetVersion: 1,
  description: "Normalize legacy settings: fill missing fields with default values",
  migrate(payload: { snapshot: StorageSnapshot }): StorageSnapshot {
    const globalSettings = deepMergeWithDefaults<GlobalSettings>({
      defaults: GLOBAL_SETTINGS,
      saved: payload.snapshot.globalSettings,
    });

    const rawOverrides = (payload.snapshot.overridesSettings as Record<string, unknown> | null) || undefined;
    const overridesSettings: OverridesSettings = {
      pages: (rawOverrides?.["pages"] as PagesOverrideSettings) ?? {},
      columns: (rawOverrides?.["columns"] as ColumnsOverrideSettings) ?? {},
      groups: (rawOverrides?.["groups"] as GroupsOverrideSettings) ?? {},
      bookmarks: (rawOverrides?.["bookmarks"] as BookmarksOverrideSettings) ?? {},
    };

    return { globalSettings, overridesSettings };
  },
};
