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
import { checkboxIconSizeMap } from "@app/constants/checkbox.constants";
import type { CheckboxLabelPosition, CheckboxSize } from "@app/types/checkbox.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideCheck, LucideMinus } from "@lucide/angular";

/**
 * @class CheckboxComponent
 * @selector app-checkbox
 * @description A custom checkbox component.
 * @property {string} `id` - The id of the checkbox.
 * @property {string} `label` - The label of the checkbox.
 * @property {CheckboxLabelPosition} `labelPosition` - The position of the label.
 * @property {CheckboxSize} `size` - The size of the checkbox. Defaults to "small".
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
  host: {
    class: "flex",
  },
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
      "cursor-pointer",
      "has-disabled:cursor-not-allowed has-disabled:opacity-50",
    ),
  );

  protected readonly checkboxClass = computed(() =>
    cn("m-checkbox", `m-checkbox-${this.size()}`, this.raised() && "m-checkbox-raised"),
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
