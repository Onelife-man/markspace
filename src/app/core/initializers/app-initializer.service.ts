import { MigrationInitializerService } from "./migration-initializer.service";
import { SettingsInitializerService } from "./settings-initializer.service";
import { inject, Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class AppInitializerService {
  private readonly migrationInitializer = inject(MigrationInitializerService);
  private readonly settingsInitializer = inject(SettingsInitializerService);

  public async appInit() {
    await this.migrationInitializer.runMigrationsIfNeeded();
    await this.settingsInitializer.initialize();
  }
}
