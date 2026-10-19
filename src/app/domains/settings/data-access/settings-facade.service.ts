import { SettingsActions } from "./+state/settings.actions";
import { fromSettings } from "./+state/settings.reducer";
import { inject, Injectable } from "@angular/core";
import type { GroupSettings } from "@app/types/groups.types";
import type { Color, LanguageCode, Theme } from "@app/types/settings.types";
import { Store } from "@ngrx/store";

@Injectable({
  providedIn: "root",
})
export class SettingsFacadeService {
  private readonly store = inject(Store);

  public selectSettings$ = this.store.select(fromSettings.selectSettings);
  public selectLoading$ = this.store.select(fromSettings.selectLoading);
  public selectLoaded$ = this.store.select(fromSettings.selectLoaded);
  public selectError$ = this.store.select(fromSettings.selectError);

  public selectLanguage$ = this.store.select(fromSettings.selectLanguage);
  public selectTheme$ = this.store.select(fromSettings.selectTheme);
  public selectPrimaryColor$ = this.store.select(fromSettings.selectPrimaryColor);
  public selectAccentColor$ = this.store.select(fromSettings.selectAccentColor);
  public selectColumnsCount$ = this.store.select(fromSettings.selectColumnsCount);
  public selectPagesSettings$ = this.store.select(fromSettings.selectPagesSettings);
  public selectColumnsSettings$ = this.store.select(fromSettings.selectColumnsSettings);
  public selectGroupsSettings$ = this.store.select(fromSettings.selectGroupsSettings);
  public selectBookmarksSettings$ = this.store.select(fromSettings.selectBookmarksSettings);

  // ============================================================================
  // ACTIONS
  // ============================================================================

  public loadSettings(): void {
    this.store.dispatch(SettingsActions.loadSettings());
  }

  public changeLanguage(payload: { language: LanguageCode }): void {
    this.store.dispatch(SettingsActions.changeLanguage({ language: payload.language }));
  }

  public changeTheme(payload: { theme: Theme }): void {
    this.store.dispatch(SettingsActions.changeTheme({ theme: payload.theme }));
  }

  public changePrimaryColor(payload: { primaryColor: Color }): void {
    this.store.dispatch(SettingsActions.changePrimaryColor({ primaryColor: payload.primaryColor }));
  }
  public changeAccentColor(payload: { accentColor: Color }): void {
    this.store.dispatch(SettingsActions.changeAccentColor({ accentColor: payload.accentColor }));
  }

  public changeColumnsCount(payload: { columnsCount: number }): void {
    this.store.dispatch(SettingsActions.changeColumnsCount(payload));
  }

  public changeGroupSettings(payload: { groupSettings: GroupSettings }): void {
    this.store.dispatch(SettingsActions.changeGroupSettings(payload));
  }
}
