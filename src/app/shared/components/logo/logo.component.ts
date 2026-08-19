import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import { cn } from "@app/utils/tailwind.utils";

@Component({
  selector: "app-logo",
  imports: [],
  templateUrl: "./logo.component.html",
  styleUrl: "./logo.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly classes = input<string>("");
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  // ==================== Computed =================================================
  protected readonly classes_ = computed(() => cn("flex justify-center ", this.classes()));
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
