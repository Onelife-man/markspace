import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import { radioSizeClasses, radioSizeClassesIconOnly } from "@app/constants/radio.constants";
import type { RadioSize } from "@app/types/forms";
import { cn } from "@app/utils";
import { LucideDynamicIcon, type LucideIcon } from "@lucide/angular";

/**
 * @class RadioComponent
 * @selector app-radio
 * @description A custom radio button component.
 * @property {string} `value` - The value of the radio button.
 * @property {string} `name` - The name of the radio button group.
 * @property {string} `label` - The label of the radio button.
 * @property {LucideIconData} `icon` - The icon of the radio button.
 * @property {RadioSize} `size` - The size of the radio button.
 * @property {boolean} `raised` - Whether the radio button is raised.
 * @property {boolean} `checked` - Whether the radio button is checked.
 * @property {boolean} `disabled` - Whether the radio button is disabled.
 */
@Component({
  selector: "app-radio",
  imports: [LucideDynamicIcon],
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
  public readonly value = input.required<string>();
  public readonly name = input.required<string>();
  public readonly label = input<string>();
  public readonly icon = input<LucideIcon>();
  public readonly size = input<RadioSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly checked = model(false);
  public readonly disabled = model(false);
  // ==================== Outputs ==================================================
  public readonly changed = output<string>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  public readonly id = signal(`radio-${++RadioComponent.counter}`);
  // ==================== Computed =================================================
  protected readonly radioClass = computed(() =>
    cn(
      "relative cursor-pointer leading-none",
      "flex flex-row items-center justify-center gap-2 w-fit",
      "transition-colors duration-300 ease-in-out",
      "border rounded-sm",
      "border-secondary-600 bg-transparent text-secondary-600 dark:border-secondary-500 dark:bg-transparent dark:text-white",
      "hover:border-accent-700 hover:bg-accent-700 hover:text-white dark:hover:border-accent-600 dark:hover:bg-accent-600 dark:hover:text-white",
      "active:border-accent-800 active:bg-accent-800 active:text-white dark:active:border-accent7500 dark:active:bg-accent-700 dark:active:text-white",
      "peer-checked/radio:border-accent-600 peer-checked/radio:bg-accent-600 peer-checked/radio:text-white dark:peer-checked/radio:border-accent-500 dark:peer-checked/radio:bg-accent-500 dark:peer-checked/radio:text-white",
      "peer-focus-visible/radio:outline-none peer-focus-visible/radio:ring-2 peer-focus-visible/radio:ring-offset-2 peer-focus-visible/radio:ring-offset-white dark:peer-focus-visible/radio:ring-offset-primary-900 peer-focus-visible/radio:ring-accent-600 dark:peer-focus-visible/radio:ring-accent-500",
      "peer-checked/radio:z-10",
      this.icon() && !this.label() ? radioSizeClassesIconOnly[this.size()] : radioSizeClasses[this.size()],
      this.raised() ? "shadow-sm" : "",
      this.disabled() ? "opacity-50 cursor-not-allowed pointer-events-none" : "",
    ),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================

  // ==================== Methods ==================================================

  protected onChange(): void {
    if (this.disabled()) return;
    const value = this.value();
    this.changed.emit(value);
    this.onChangeFn(value);
    this.onTouchedFn();
  }

  private onChangeFn: (value: string) => void = () => {
    /* empty */
  };
  private onTouchedFn: () => void = () => {
    /* empty */
  };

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
