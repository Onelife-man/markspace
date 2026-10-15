import { SelectComponent } from "../select/select.component";
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_LANGUAGES } from "@app/constants/app.constants";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import type { LanguageCodeItem } from "@app/types/settings.types";

type ItemView = LanguageCodeItem & { label: string };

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
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly items: ItemView[] = APP_LANGUAGES.map(item => ({
    ...item,
    label: `${item.nameNative} (${item.nameEn})`,
  }));
  public readonly language = toSignal(this.settingsFacade.selectLanguage$);
  // ==================== Computed =================================================
  public readonly defaultValue = computed(() => {
    const language = this.language();
    return this.items.find(item => item.code === language);
  });
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  public changeLanguage(language: ItemView): void {
    this.settingsFacade.changeLanguage({ language: language.code });
  }
  // ==================== ControlValueAccessor =====================================
}
