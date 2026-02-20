import { inject, Injectable } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings";
import { TranslateService } from "@ngx-translate/core";

@Injectable({
  providedIn: "root",
})
export class SettingsSyncService {
  private readonly settingsFacade = inject(SettingsFacadeService);
  private readonly translateService = inject(TranslateService);

  constructor() {
    this.languageSync();
  }

  languageSync(): void {
    this.settingsFacade.selectLanguage$.pipe(takeUntilDestroyed()).subscribe({
      next: language => {
        this.translateService.use(language);
      },
    });
  }
}
