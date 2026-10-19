import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { APP_GITHUB, APP_MAIL } from "@app/constants/app.constants";
import { ToastService } from "@app/core/services/toast.service";
import { CopyButtonComponent } from "@app/shared/components/copy-button/copy-button.component";
import { LanguageSelectComponent } from "@app/shared/components/language-select/language-select.component";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-language-settings",
  imports: [TranslatePipe, LanguageSelectComponent, CopyButtonComponent],
  templateUrl: "./language-settings.component.html",
  styleUrl: "./language-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly toastService = inject(ToastService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly appMail = APP_MAIL;
  protected readonly appGithub = APP_GITHUB;
  // ==================== State ====================================================
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected copyToClipboard(value: string) {
    navigator.clipboard.writeText(value);
    this.toastService.info({ message: this.translateService.instant("COPY_TO_CLIPBOARD") });
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
