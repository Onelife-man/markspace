import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import { iconSizeMap } from "@app/constants/button.constants";
import type { SegmentControlOption, SegmentControlSize } from "@app/types/segment-control.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideDynamicIcon } from "@lucide/angular";

@Component({
  selector: "app-segment-control",
  imports: [LucideDynamicIcon],
  templateUrl: "./segment-control.component.html",
  styleUrl: "./segment-control.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => SegmentControlComponent),
    },
  ],
})
export class SegmentControlComponent implements ControlValueAccessor {
  // ==================== Static ===================================================
  protected readonly randomId = `select-button-${Math.random().toString(36).slice(2)}`;
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly value = input<string>();
  public readonly name = input<string>("");
  public readonly options = input.required<SegmentControlOption[]>();
  public readonly size = input<SegmentControlSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly disabled = input<boolean>(false);
  // ==================== Outputs ==================================================
  public readonly changed = output<string>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  private readonly _value = signal<string>("");
  private readonly _disabled = signal<boolean>(false);
  // ==================== Computed =================================================
  protected readonly currentValue = computed(() => this._value() || this.value() || "");
  protected readonly isDisabled = computed(() => this.disabled() || this._disabled());
  protected readonly isIconOnly = computed(() => this.options().every(option => !!option.icon && !option.label));
  protected readonly wrapperClasses = computed(() =>
    cn(
      "m-segment-wrapper",
      this.raised() && "m-segment-wrapper-raised",
      `m-segment-wrapper-${this.size()}`,
      this.isIconOnly() && "m-segment-wrapper-icon-only",
    ),
  );
  protected readonly radioClass = computed(() => cn("group m-segment", `m-segment-${this.size()}`));
  protected readonly iconSize = computed(() => iconSizeMap[this.size()]);
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onChange(value: string): void {
    if (this.disabled()) return;
    this.changed.emit(value);
    this.onChangeFn(value);
    this.onTouchedFn();
  }
  // ==================== Methods ==================================================
  protected readonly isChecked = (value: string): boolean => value === this.currentValue();
  // ==================== ControlValueAccessor =====================================
  private onChangeFn: (value: string) => void = () => void 0;
  private onTouchedFn: () => void = () => void 0;

  writeValue(value: string): void {
    this._value.set(value);
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
  }
}
