import { inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings";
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

  settingsFacade.selectColorPalette$.pipe(takeUntilDestroyed()).subscribe({
    next: colorPalette => {
      const root = document.documentElement;
      root.setAttribute("data-color-scheme", colorPalette);
    },
  });
}
