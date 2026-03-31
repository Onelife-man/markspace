import { inject, Injectable } from "@angular/core";
import { SettingsFacadeService } from "@app/domains/settings";

@Injectable({
  providedIn: "root",
})
export class SettingsInitializerService {
  private readonly settingsFacade = inject(SettingsFacadeService);

  public initialize() {
    this.settingsFacade.loadSettings();
  }
}
