import { TitleCasePipe } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_COLOR_PALETTES } from "@app/constants";
import { SettingsFacadeService } from "@app/domains/settings";
import { SelectComponent } from "@app/shared/components";
import type { ColorPaletteOption, Theme } from "@app/types/settings";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-appearance-settings",
  imports: [TranslatePipe, TitleCasePipe, SelectComponent],
  templateUrl: "./appearance-settings.component.html",
  styleUrl: "./appearance-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly settingsFacade = inject(SettingsFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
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
  public onThemeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const theme = target.value as Theme;
    this.settingsFacade.changeTheme({ theme });
  }

  public changeColorPalette(palette: ColorPaletteOption): void {
    this.settingsFacade.changeColorPalette({ colorPalette: palette.value });
  }
}
