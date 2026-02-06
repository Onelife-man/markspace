import { AppSettings } from "../settings";

export enum StorageKey {
  APP_SETTINGS = "appSettings",
}

export interface StorageData {
  appSettings?: AppSettings;
}
