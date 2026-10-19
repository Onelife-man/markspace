import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from "@angular/core";
import { ToastService } from "@app/core/services/toast.service";
import { LucideCheck, LucideCopy } from "@lucide/angular";
import { TranslateService } from "@ngx-translate/core";

/**
 * @class CopyButtonComponent
 * @selector app-copy-button
 * @description Component to copy text
 * @property {string} `text` - The text to copy.
 * @property {number} `feedbackDuration` - The duration of the feedback.
 * @property {string} `copyLabel` - The label of the copy button.
 * @property {string} `copiedLabel` - The label of the copied button.
 */
@Component({
  selector: "app-copy-button",
  imports: [LucideCheck, LucideCopy],
  templateUrl: "./copy-button.component.html",
  styleUrl: "./copy-button.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "inline-flex items-center justify-center",
  },
})
export class CopyButtonComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly toastService = inject(ToastService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  public readonly text = input<string>("");
  public readonly feedbackDuration = input<number>(1500);
  public readonly copyLabel = input<string>("COMMON.COPY");
  public readonly copiedLabel = input<string>("COMMON.COPIED");
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly copied = signal(false);
  // ==================== Computed =================================================
  protected readonly label = computed(() =>
    this.translateService.instant(this.copied() ? this.copiedLabel() : this.copyLabel()),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected async copy() {
    try {
      navigator.clipboard.writeText(this.text());
      this.copied.set(true);
      this.toastService.info({ message: this.translateService.instant(this.copiedLabel()) });
      setTimeout(() => this.copied.set(false), this.feedbackDuration());
    } catch (error) {
      console.error("Error copying to clipboard:", error);
    }
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
