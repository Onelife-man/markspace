import { SettingsActions } from "./settings.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { switchMap } from "rxjs";

@Injectable()
export class SettingsEffects {
  private readonly actions$ = inject(Actions);
  private readonly storageService = inject(StorageService);

  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.loadSettings),
      switchMap(async () => {
        try {
          const settings = await this.storageService.getGlobalSettings();
          console.log("Loaded settings:", settings.language);
          return SettingsActions.loadSettingsSuccess({ settings });
        } catch (error) {
          return SettingsActions.loadSettingsFailure({ error: (error as Error).message });
        }
      }),
    ),
  );

  changeLanguage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.changeLanguage),
      switchMap(async action => {
        try {
          console.log("Changing language to:", action.language);
          await this.storageService.updateGlobalSettings({ settings: { language: action.language } });
          return SettingsActions.changeLanguageSuccess({ language: action.language });
        } catch (error) {
          return SettingsActions.changeLanguageFailure({ error: (error as Error).message });
        }
      }),
    ),
  );

  changeTheme$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.changeTheme),
      switchMap(async action => {
        try {
          await this.storageService.updateGlobalSettings({ settings: { theme: action.theme } });
          return SettingsActions.changeThemeSuccess({ theme: action.theme });
        } catch (error) {
          return SettingsActions.changeThemeFailure({ error: (error as Error).message });
        }
      }),
    ),
  );
}
