import { fromSettings } from "./+state";
import { SettingsActions } from "./+state";
import { inject, Injectable } from "@angular/core";
import type { GroupSettings } from "@app/types/groups.types";
import type { ColorPalette, Language, Theme } from "@app/types/settings.types";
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
  public selectColorPalette$ = this.store.select(fromSettings.selectColorPalette);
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

  public changeLanguage(payload: { language: Language }): void {
    this.store.dispatch(SettingsActions.changeLanguage({ language: payload.language }));
  }

  public changeTheme(payload: { theme: Theme }): void {
    this.store.dispatch(SettingsActions.changeTheme({ theme: payload.theme }));
  }

  public changeColorPalette(payload: { colorPalette: ColorPalette }): void {
    this.store.dispatch(SettingsActions.changeColorPalette({ colorPalette: payload.colorPalette }));
  }

  public changeGroupSettings(payload: { groupSettings: GroupSettings }): void {
    this.store.dispatch(SettingsActions.changeGroupSettings(payload));
  }
}
