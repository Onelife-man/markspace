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
    this.themeSync();
  }

  languageSync(): void {
    this.settingsFacade.selectLanguage$.pipe(takeUntilDestroyed()).subscribe({
      next: language => {
        this.translateService.use(language);
      },
    });
  }

  themeSync(): void {
    this.settingsFacade.selectTheme$.pipe(takeUntilDestroyed()).subscribe({
      next: theme => {
        const root = document.documentElement;
        root.classList.toggle(
          "dark",
          theme === "dark" || (theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches),
        );
      },
    });
  }
}
