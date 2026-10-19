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

  changePrimaryColor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.changePrimaryColor),
      switchMap(async ({ primaryColor }) => {
        try {
          await this.storageService.updateGlobalSettings({ settings: { primaryColor } });
          return SettingsActions.changePrimaryColorSuccess({ primaryColor });
        } catch (error) {
          return SettingsActions.changePrimaryColorFailure({ error: (error as Error).message });
        }
      }),
    ),
  );

  changeAccentColor$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.changeAccentColor),
      switchMap(async ({ accentColor }) => {
        try {
          await this.storageService.updateGlobalSettings({ settings: { accentColor } });
          return SettingsActions.changeAccentColorSuccess({ accentColor });
        } catch (error) {
          return SettingsActions.changeAccentColorFailure({ error: (error as Error).message });
        }
      }),
    ),
  );

  changeGroupSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.changeGroupSettings),
      switchMap(async ({ groupSettings }) => {
        try {
          this.storageService.updateGlobalSettings({ settings: { groups: groupSettings } });
          return SettingsActions.changeGroupSettingsSuccess({ groupSettings });
        } catch (error) {
          return SettingsActions.changeGroupSettingsFailure({ error: (error as Error).message });
        }
      }),
    ),
  );

  changeColumnsCount$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SettingsActions.changeColumnsCount),
      switchMap(async ({ columnsCount }) => {
        try {
          this.storageService.updateGlobalSettings({ settings: { columnsCount } });
          return SettingsActions.changeColumnsCountSuccess({ columnsCount });
        } catch (error) {
          return SettingsActions.changeColumnsCountFailure({ error: (error as Error).message });
        }
      }),
    ),
  );
}
