import type { GlobalSettings, Language } from "@app/types/settings";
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
  },
});
