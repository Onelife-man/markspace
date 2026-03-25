// import type { GlobalSettings, OverridesSettings } from "../settings";

export interface StorageSnapshot {
  globalSettings: unknown;
  overridesSettings: unknown;
}

export interface Migration {
  targetVersion: number;
  description: string;
  migrate: (payload: { snapshot: StorageSnapshot }) => Promise<StorageSnapshot> | StorageSnapshot;
}
