import { inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import { TranslateService } from "@ngx-translate/core";

export function initializeSettingsSync() {
  const settingsFacade = inject(SettingsFacadeService);
  const translateService = inject(TranslateService);

  settingsFacade.selectLanguage$.pipe(takeUntilDestroyed()).subscribe({
    next: language => {
      translateService.use(language);
    },
  });

  settingsFacade.selectTheme$.pipe(takeUntilDestroyed()).subscribe({
    next: theme => {
      const root = document.documentElement;
      root.classList.toggle(
        "dark",
        theme === "dark" || (theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches),
      );
    },
  });

  settingsFacade.selectPrimaryColor$.pipe(takeUntilDestroyed()).subscribe({
    next: primaryColor => document.documentElement.setAttribute("data-primary-color", primaryColor),
  });

  settingsFacade.selectAccentColor$.pipe(takeUntilDestroyed()).subscribe({
    next: accentColor => document.documentElement.setAttribute("data-accent-color", accentColor),
  });
}
