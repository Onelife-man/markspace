import type { GroupSettings } from "@app/types/groups.types";
import type { ColorPalette, GlobalSettings, Language, Theme } from "@app/types/settings.types";
import { createActionGroup, emptyProps, props } from "@ngrx/store";

export const SettingsActions = createActionGroup({
  source: "Settings",
  events: {
    "Load Settings": emptyProps(),
    "Load Settings Success": props<{ settings: GlobalSettings }>(),
    "Load Settings Failure": props<{ error: string }>(),

    "Change Language": props<{ language: Language }>(),
    "Change Language Success": props<{ language: Language }>(),
    "Change Language Failure": props<{ error: string }>(),

    "Change Theme": props<{ theme: Theme }>(),
    "Change Theme Success": props<{ theme: Theme }>(),
    "Change Theme Failure": props<{ error: string }>(),

    "Change Color Palette": props<{ colorPalette: ColorPalette }>(),
    "Change Color Palette Success": props<{ colorPalette: ColorPalette }>(),
    "Change Color Palette Failure": props<{ error: string }>(),

    "Change Group Settings": props<{ groupSettings: GroupSettings }>(),
    "Change Group Settings Success": props<{ groupSettings: GroupSettings }>(),
    "Change Group Settings Failure": props<{ error: string }>(),
  },
});
