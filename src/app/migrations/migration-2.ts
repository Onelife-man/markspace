import { GLOBAL_SETTINGS } from "@app/constants/app.constants";
import type { Migration, StorageSnapshot } from "@app/types/migrations.types";
import type { GlobalSettings } from "@app/types/settings.types";

export const migration2: Migration = {
  targetVersion: 2,
  description:
    "Moving from choosing one ready-made color theme (colorPalette) to independently choosing two base colors — primaryColor and accentColor — for a greater number of possible theme combinations.",
  migrate(payload: { snapshot: StorageSnapshot }): StorageSnapshot {
    const globalSettings: GlobalSettings = GLOBAL_SETTINGS;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const savedGlobalSettings = payload.snapshot.globalSettings as any;
    const overridesSettings = payload.snapshot.overridesSettings;

    delete savedGlobalSettings["colorPalette"];
    savedGlobalSettings["primaryColor"] = globalSettings.primaryColor;
    savedGlobalSettings["accentColor"] = globalSettings.accentColor;

    return {
      globalSettings: { ...globalSettings, ...savedGlobalSettings },
      overridesSettings,
    };
  },
};
