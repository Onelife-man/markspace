import { SettingsInitializerService } from "./settings-initializer.service";
import { inject, Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class AppInitializerService {
  private readonly settingsInitializer = inject(SettingsInitializerService);

  public async appInit() {
    await this.settingsInitializer.initialize();
  }
}
