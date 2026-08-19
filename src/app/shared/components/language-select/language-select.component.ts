import { SelectComponent } from "../select/select.component";
import { ChangeDetectionStrategy, Component, computed, inject, signal } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_LANGUAGES_WITH_LABEL } from "@app/constants/app.constants";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import type { LanguageOption } from "@app/types/settings.types";
import { TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-language-select",
  imports: [SelectComponent],
  templateUrl: "./language-select.component.html",
  styleUrl: "./language-select.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSelectComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly settingsFacade = inject(SettingsFacadeService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  public readonly items = signal<LanguageOption[]>(this.getOptions());
  public readonly language = toSignal(this.settingsFacade.selectLanguage$);
  // ==================== Computed =================================================
  public readonly defaultValue = computed(() => {
    const language = this.language();
    return this.items().find(item => item.value === language);
  });
  // ==================== Lifecycle ================================================
  constructor() {
    this.translateService.onLangChange.subscribe({
      next: () => this.items.set(this.getOptions()),
    });
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  private getOptions() {
    return APP_LANGUAGES_WITH_LABEL.map(opt => ({
      ...opt,
      label: this.translateService.instant(`LANGUAGE.${opt.label}`),
    }));
  }

  public changeLanguage(language: LanguageOption): void {
    this.settingsFacade.changeLanguage({ language: language.value });
  }
  // ==================== ControlValueAccessor =====================================
}
