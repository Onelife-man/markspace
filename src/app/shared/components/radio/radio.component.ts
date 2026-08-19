import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import type { RadioLabelPosition, RadioSize } from "@app/types/radio.types";
import { cn } from "@app/utils/tailwind.utils";

/**
 * @class RadioComponent
 * @selector app-radio
 * @description A custom radio button component.
 * @property {string} `id` - The id of the radio button.
 * @property {string} `value` - The value of the radio button.
 * @property {string} `name` - The name of the radio button group.
 * @property {string} `label` - The label of the radio button.
 * @property {RadioLabelPosition} `labelPosition` - The position of the label.
 * @property {RadioSize} `size` - The size of the radio button.
 * @property {boolean} `raised` - Whether the radio button is raised.
 * @property {boolean} `checked` - Whether the radio button is checked.
 * @property {boolean} `disabled` - Whether the radio button is disabled.
 */
@Component({
  selector: "app-radio",
  imports: [],
  templateUrl: "./radio.component.html",
  styleUrl: "./radio.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "select-none",
  },
  providers: [{ provide: NG_VALUE_ACCESSOR, multi: true, useExisting: forwardRef(() => RadioComponent) }],
})
export class RadioComponent implements ControlValueAccessor {
  // ==================== Static ===================================================
  private static counter = 0;
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly id = input<string>(`radio-${++RadioComponent.counter}`);
  public readonly value = input.required<string>();
  public readonly name = input.required<string>();
  public readonly label = input<string>();
  public readonly labelPosition = input<RadioLabelPosition>("left");
  public readonly size = input<RadioSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly checked = model(false);
  public readonly disabled = model(false);
  // ==================== Outputs ==================================================
  public readonly changed = output<string>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  // ==================== Computed =================================================
  protected readonly wrapperClass = computed(() =>
    cn(
      "inline-flex items-center gap-2",
      this.labelPosition() === "left" ? "flex-row" : "flex-row-reverse",
      "cursor-pointer",
      "has-disabled:cursor-not-allowed has-disabled:opacity-50",
    ),
  );
  protected readonly radioClass = computed(() =>
    cn("m-radio", `m-radio-${this.size()}`, this.raised() && "m-radio-raised"),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onChange(): void {
    if (this.disabled()) return;
    this.checked.set(true);
    const value = this.value();
    this.changed.emit(value);
    this.onChangeFn(value);
    this.onTouchedFn();
  }
  // ==================== Methods ==================================================

  private onChangeFn: (value: string) => void = () => void 0;
  private onTouchedFn: () => void = () => void 0;

  writeValue(value: string): void {
    this.checked.set(this.value() === value);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
