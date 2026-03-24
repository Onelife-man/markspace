import { inject, Injectable } from "@angular/core";
import { SettingsFacadeService } from "@app/domains/settings";
import { filter, firstValueFrom, take, tap } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class SettingsInitializerService {
  private readonly settingsFacade = inject(SettingsFacadeService);

  public initialize() {
    this.settingsFacade.loadSettings();

    return firstValueFrom(
      this.settingsFacade.selectLoading$.pipe(
        filter(loading => !loading),
        take(1),
        tap(() => console.log("Settings loaded")),
      ),
    );
  }
}
