import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  type OnDestroy,
  type OnInit,
} from "@angular/core";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import type { Toast, ToastType } from "@app/types/toast.types";
import { cn } from "@app/utils/tailwind.utils";
import {
  LucideCheck,
  LucideDynamicIcon,
  LucideInfo,
  LucideTriangleAlert,
  LucideX,
  type LucideIcon,
} from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

interface ToastIcon extends Record<ToastType, LucideIcon> {
  close: LucideIcon;
}

const toastSeverityClassesMap: Record<ToastType, string> = {
  info: "border-info-600 bg-linear-to-r from-info-600/70 to-primary-200/70 dark:to-primary-600/70 to-20%",
  success: "border-success-600 bg-linear-to-r from-success-600/70 to-primary-200/70 dark:to-primary-600/70 to-20%",
  warning: "border-warning-600 bg-linear-to-r from-warning-600/70 to-primary-200/70 dark:to-primary-600/70 to-20%",
  danger: "border-danger-600 bg-linear-to-r from-danger-600/70 to-primary-200/70 dark:to-primary-600/70 to-20%",
  help: "border-help-600 bg-linear-to-r from-help-600/70 to-primary-200/70 dark:to-primary-600/70 to-20%",
};

const toastIconClassesMap: Record<ToastType, string> = {
  info: "text-info-600",
  success: "text-success-600",
  warning: "text-warning-600",
  danger: "text-danger-600",
  help: "text-help-600",
};

const progressBarClassesMap: Record<ToastType, string> = {
  info: "bg-info-600/70",
  success: "bg-success-600/70",
  warning: "bg-warning-600/70",
  danger: "bg-danger-600/70",
  help: "bg-help-600/70",
};

@Component({
  selector: "app-toast",
  imports: [ButtonComponent, TranslatePipe, LucideDynamicIcon],
  templateUrl: "./toast.component.html",
  styleUrl: "./toast.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent implements OnInit, OnDestroy {
  // ==================== Static ===================================================
  protected readonly icons: ToastIcon = {
    close: LucideX,
    info: LucideInfo,
    success: LucideCheck,
    warning: LucideTriangleAlert,
    danger: LucideX,
    help: LucideInfo,
  };
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly toast = input.required<Toast>();
  // ==================== Outputs ==================================================
  public readonly closed = output<void>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly isPaused = signal(false);

  private timeoutId?: ReturnType<typeof setTimeout>;
  private remainingTime = 0;
  private startedAt = 0;
  // ==================== Computed =================================================
  protected readonly toastClasses = computed(() =>
    cn(
      "relative pointer-events-auto rounded-sm flex justify-between items-start shadow-sm shadow-primary-950 backdrop-blur-sm border",
      toastSeverityClassesMap[this.toast().type],
    ),
  );

  protected readonly toastIconClasses = computed(() => cn(toastIconClassesMap[this.toast().type]));

  protected readonly progressClasses = computed(() =>
    cn("toast-progress-bar h-full", progressBarClassesMap[this.toast().type], this.isPaused() && "is-paused"),
  );
  // ==================== Lifecycle ================================================
  public ngOnInit(): void {
    const duration = this.toast().duration;
    if (duration) {
      this.remainingTime = duration;
      this.startTimer();
    }
  }

  public ngOnDestroy(): void {
    clearTimeout(this.timeoutId);
  }
  // ==================== Event Handlers ===========================================
  protected onMouseEnter(): void {
    if (!this.toast().duration) {
      return;
    }

    this.isPaused.set(true);
    clearTimeout(this.timeoutId);
    this.remainingTime -= Date.now() - this.startedAt;
  }

  protected onMouseLeave(): void {
    if (!this.toast().duration) {
      return;
    }

    this.isPaused.set(false);
    this.startTimer();
  }
  // ==================== Methods ==================================================
  private startTimer(): void {
    this.startedAt = Date.now();
    this.timeoutId = setTimeout(() => this.closed.emit(), this.remainingTime);
  }
  // ==================== ControlValueAccessor =====================================
}
