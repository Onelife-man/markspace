import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_COLOR_PALETTES } from "@app/constants/app.constants";
import { SettingsFacadeService } from "@app/domains/settings";
import { SegmentControlComponent, SelectComponent } from "@app/shared/components";
import type { SegmentControlOption } from "@app/types/segment-control.types";
import type { ColorPaletteOption, Theme } from "@app/types/settings.types";
import { LucideMoon, LucideSun, LucideSunMoon, type LucideIcon } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-appearance-settings",
  imports: [TranslatePipe, SegmentControlComponent, SelectComponent],
  templateUrl: "./appearance-settings.component.html",
  styleUrl: "./appearance-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly settingsFacade = inject(SettingsFacadeService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly themes: Theme[] = ["light", "dark", "auto"];
  protected readonly colorModes: SegmentControlOption[] = [
    {
      label: this.translateService.instant("SETTINGS.APPEARANCE.THEME.OPTIONS.LIGHT"),
      value: "light",
      icon: LucideSun,
    },
    { label: this.translateService.instant("SETTINGS.APPEARANCE.THEME.OPTIONS.DARK"), value: "dark", icon: LucideMoon },
    {
      label: this.translateService.instant("SETTINGS.APPEARANCE.THEME.OPTIONS.AUTO"),
      value: "auto",
      icon: LucideSunMoon,
    },
  ];
  protected readonly icons: Record<Theme, LucideIcon> = {
    light: LucideSun,
    dark: LucideMoon,
    auto: LucideSunMoon,
  };
  protected readonly palettes = APP_COLOR_PALETTES;
  // ==================== State ====================================================
  public readonly theme = toSignal(this.settingsFacade.selectTheme$, { initialValue: "auto" });
  public readonly colorPalette = toSignal(this.settingsFacade.selectColorPalette$, {
    initialValue: "default",
  });
  // ==================== Computed =================================================
  protected readonly defaultPalette = computed(() => {
    const colorPalette = this.colorPalette();
    return this.palettes.find(palette => palette.value === colorPalette);
  });
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  public onThemeChange(value: string): void {
    console.log("onThemeChange", value);
    if (this.themes.includes(value as Theme)) {
      const theme = value as Theme;
      this.settingsFacade.changeTheme({ theme });
    }
  }

  public changeColorPalette(palette: ColorPaletteOption): void {
    this.settingsFacade.changeColorPalette({ colorPalette: palette.value });
  }
}
