import { inject, Injectable } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings";
import { TranslateService } from "@ngx-translate/core";

@Injectable({
  providedIn: "root",
})
export class LanguageSyncService {
  private readonly settingsFacade = inject(SettingsFacadeService);
  private readonly translateService = inject(TranslateService);

  init(): void {
    this.settingsFacade.selectLanguage$.pipe(takeUntilDestroyed()).subscribe({
      next: language => {
        console.log("Language changed to:", language);
        this.translateService.use(language);
      },
    });
  }

  constructor() {
    this.init();
  }
}
