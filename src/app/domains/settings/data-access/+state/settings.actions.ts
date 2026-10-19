import type { GroupSettings } from "@app/types/groups.types";
import type { Color, GlobalSettings, LanguageCode, Theme } from "@app/types/settings.types";
import { createActionGroup, emptyProps, props } from "@ngrx/store";

export const SettingsActions = createActionGroup({
  source: "Settings",
  events: {
    "Load Settings": emptyProps(),
    "Load Settings Success": props<{ settings: GlobalSettings }>(),
    "Load Settings Failure": props<{ error: string }>(),

    "Change Language": props<{ language: LanguageCode }>(),
    "Change Language Success": props<{ language: LanguageCode }>(),
    "Change Language Failure": props<{ error: string }>(),

    "Change Theme": props<{ theme: Theme }>(),
    "Change Theme Success": props<{ theme: Theme }>(),
    "Change Theme Failure": props<{ error: string }>(),

    "Change Primary Color": props<{ primaryColor: Color }>(),
    "Change Primary Color Success": props<{ primaryColor: Color }>(),
    "Change Primary Color Failure": props<{ error: string }>(),

    "Change Accent Color": props<{ accentColor: Color }>(),
    "Change Accent Color Success": props<{ accentColor: Color }>(),
    "Change Accent Color Failure": props<{ error: string }>(),

    "Change Columns Count": props<{ columnsCount: number }>(),
    "Change Columns Count Success": props<{ columnsCount: number }>(),
    "Change Columns Count Failure": props<{ error: string }>(),

    "Change Group Settings": props<{ groupSettings: GroupSettings }>(),
    "Change Group Settings Success": props<{ groupSettings: GroupSettings }>(),
    "Change Group Settings Failure": props<{ error: string }>(),
  },
});
