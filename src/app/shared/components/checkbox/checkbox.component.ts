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
import { checkboxIconSizeMap, checkboxSizeClasses } from "@app/constants/checkbox.constants";
import type { CheckboxLabelPosition, CheckboxSize } from "@app/types/checkbox";
import { cn } from "@app/utils";
import { LucideCheck, LucideMinus } from "@lucide/angular";

/**
 * @class CheckboxComponent
 * @selector app-checkbox
 * @description A custom checkbox component.
 * @property {string} `id` - The id of the checkbox.
 * @property {string} `label` - The label of the checkbox.
 * @property {CheckboxLabelPosition} `labelPosition` - The position of the label.
 * @property {CheckboxSize} `size` - The size of the checkbox.
 * @property {boolean} `raised` - Whether the checkbox is raised.
 * @property {boolean} `checked` - Whether the checkbox is checked.
 * @property {boolean} `indeterminate` - Whether the checkbox is in indeterminate state.
 * @property {boolean} `disabled` - Whether the checkbox is disabled.
 * @property {T | null} `value` - The value of the checkbox.
 * @property {EventEmitter<{ value: T | null; checked: boolean }>} `changed` - The event emitted when the checkbox state changes.
 */
@Component({
  selector: "app-checkbox",
  imports: [LucideCheck, LucideMinus],
  templateUrl: "./checkbox.component.html",
  styleUrl: "./checkbox.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => CheckboxComponent), multi: true }],
})
export class CheckboxComponent<T> implements ControlValueAccessor {
  // ==================== Static ===================================================
  private static idCounter = 0;
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly id = input<string>(`checkbox-${++CheckboxComponent.idCounter}`);
  public readonly label = input<string>("");
  public readonly labelPosition = input<CheckboxLabelPosition>("left");
  public readonly size = input<CheckboxSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly checked = model(false);
  public readonly indeterminate = input(false);
  public readonly disabled = model(false);
  public readonly value = input<T | null>(null);
  // ==================== Outputs ==================================================
  public readonly changed = output<{ value: T | null; checked: boolean }>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  // ==================== Computed =================================================
  protected readonly wrapperClass = computed(() =>
    cn(
      "inline-flex items-center gap-2",
      this.labelPosition() === "left" ? "flex-row" : "flex-row-reverse",
      this.disabled() ? "cursor-not-allowed" : "cursor-pointer",
    ),
  );

  private readonly stateClasses = computed(() =>
    this.checked() ? "bg-accent-600 dark:bg-accent-500" : "bg-white dark:bg-primary-800",
  );

  private readonly interactionClasses = computed(() => {
    if (this.disabled()) return "opacity-50 cursor-not-allowed pointer-events-none";
    const checked = this.checked();
    return cn(
      checked
        ? "peer-hover/checkbox:border-accent-700 dark:peer-hover/checkbox:border-accent-600 peer-hover/checkbox:bg-accent-700 dark:peer-hover/checkbox:bg-accent-600"
        : "peer-hover/checkbox:border-accent-300 dark:peer-hover/checkbox:border-accent-600",
      checked
        ? "peer-active/checkbox:border-accent-800 dark:peer-active/checkbox:border-accent-700 peer-active/checkbox:bg-accent-800 dark:peer-active/checkbox:bg-accent-700"
        : "peer-active/checkbox:border-accent-800 dark:peer-active/checkbox:border-accent-700",
      "peer-focus-visible/checkbox:outline-none peer-focus-visible/checkbox:ring-2 peer-focus-visible/checkbox:ring-accent-500 peer-focus-visible/checkbox:ring-offset-2 dark:peer-focus-visible/checkbox:ring-accent-400 dark:peer-focus-visible/checkbox:ring-offset-primary-900",
    );
  });

  protected readonly checkboxClass = computed(() =>
    cn(
      "relative m-1 inline-block cursor-pointer select-none text-white",
      checkboxSizeClasses[this.size()],
      "rounded-sm border border-primary-300 dark:border-primary-600",
      "align-top transition-[color,background-color,border-color,outline-color,fill,stroke,box-shadow] content-['']",
      this.raised() ? "shadow-sm" : "",
      this.stateClasses(),
      this.interactionClasses(),
    ),
  );

  protected readonly iconSize = computed(() => checkboxIconSizeMap[this.size()]);
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onChange(): void {
    const newChecked = !this.checked();
    this.checked.set(newChecked);
    this.changed.emit({ value: this.value(), checked: newChecked });
    this.onChangeFn(newChecked);
    this.onTouchedFn();
  }

  protected onBlur(): void {
    this.onTouchedFn();
  }

  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private onChangeFn: (value: boolean) => void = (_value: boolean) => void 0;

  private onTouchedFn: () => void = () => void 0;

  writeValue(value: boolean): void {
    this.checked.set(value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
