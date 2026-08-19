import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_COLORS } from "@app/constants/app.constants";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import { SegmentControlComponent } from "@app/shared/components/segment-control/segment-control.component";
import { SelectComponent } from "@app/shared/components/select/select.component";
import type { SegmentControlOption } from "@app/types/segment-control.types";
import type { Color, ColorPaletteOption, Theme } from "@app/types/settings.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideMoon, LucideSun, LucideSunMoon, type LucideIcon } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

const colorClass: Record<Color, string> = {
  amber: "bg-amber-500",
  blue: "bg-blue-500",
  cyan: "bg-cyan-500",
  emerald: "bg-emerald-500",
  fuchsia: "bg-fuchsia-500",
  gray: "bg-gray-500",
  green: "bg-green-500",
  indigo: "bg-indigo-500",
  lime: "bg-lime-500",
  mauve: "bg-mauve-500",
  mist: "bg-mist-500",
  neutral: "bg-neutral-500",
  olive: "bg-olive-500",
  orange: "bg-orange-500",
  pink: "bg-pink-500",
  purple: "bg-purple-500",
  red: "bg-red-500",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
  slate: "bg-slate-500",
  stone: "bg-stone-500",
  taupe: "bg-taupe-500",
  teal: "bg-teal-500",
  violet: "bg-violet-500",
  yellow: "bg-yellow-500",
  zinc: "bg-zinc-500",
};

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
  protected readonly colors = APP_COLORS.map(c => ({ ...c, label: this.translateService.instant(c.label) })).sort(
    (a, b) => a.label.localeCompare(b.label),
  );
  // ==================== State ====================================================
  public readonly theme = toSignal(this.settingsFacade.selectTheme$, { initialValue: "auto" });
  public readonly primaryColor = toSignal(this.settingsFacade.selectPrimaryColor$, {
    initialValue: "slate",
  });
  public readonly accentColor = toSignal(this.settingsFacade.selectAccentColor$, {
    initialValue: "indigo",
  });
  // ==================== Computed =================================================
  protected readonly defaultPrimaryColor = computed(() => {
    const primaryColor = this.primaryColor();
    return this.colors.find(color => color.value === primaryColor);
  });
  protected readonly defaultAccentColor = computed(() => {
    const accentColor = this.accentColor();
    return this.colors.find(color => color.value === accentColor);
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

  protected changePrimaryColor(color: ColorPaletteOption): void {
    this.settingsFacade.changePrimaryColor({ primaryColor: color.value });
  }

  protected changeAccentColor(color: ColorPaletteOption): void {
    this.settingsFacade.changeAccentColor({ accentColor: color.value });
  }

  protected colorOptionClass(color: Color): string {
    return cn("w-4 h-4 rounded-full border border-white", colorClass[color]);
  }
}
