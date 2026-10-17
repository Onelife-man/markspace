import { inject, Injectable } from "@angular/core";
import { SettingsActions } from "@app/domains/settings/data-access/+state/settings.actions";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import { Actions, ofType } from "@ngrx/effects";
import { firstValueFrom } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class SettingsInitializerService {
  private readonly settingsFacade = inject(SettingsFacadeService);
  private readonly actions$ = inject(Actions);

  public async initialize() {
    const loaded = firstValueFrom(
      this.actions$.pipe(ofType(SettingsActions.loadSettingsSuccess, SettingsActions.loadSettingsFailure)),
    );
    this.settingsFacade.loadSettings();
    await loaded;
  }
}
