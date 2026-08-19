import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import { formIconSizeMap } from "@app/constants/input.constants";
import type { InputAutocomplete, InputSize, InputType } from "@app/types/input.types";
import { cn } from "@app/utils/tailwind.utils";
import { type LucideIcon, LucideDynamicIcon } from "@lucide/angular";

/**
 * @class InputComponent
 * @selector app-input
 * @description A custom input component.
 * @property {string} `value` - The value of the input.
 * @property {string} `name` - The name of the input.
 * @property {string} `id` - The id of the input.
 * @property {InputType} `type` - The type of the input.
 * @property {number} `min` - The min of the input.
 * @property {number} `max` - The max of the input.
 * @property {number} `step` - The step of the input.
 * @property {number} `minLength` - The minLength of the input.
 * @property {number} `maxLength` - The maxLength of the input.
 * @property {string} `placeholder` - The placeholder of the input.
 * @property {LucideIcon} `icon` - The icon of the input.
 * @property {boolean} `disabled` - Whether the input is disabled.
 * @property {boolean} `readonly` - Whether the input is readonly.
 * @property {InputAutocomplete} `autocomplete` - The autocomplete of the input.
 * @property {InputSize} `size` - The size of the input.
 * @property {boolean} `raised` - Whether the input is raised.
 * @property {boolean} `rounded` - Whether the input is rounded.
 * @property {boolean} `fluid` - Whether the input is fluid.
 * @property {EventEmitter<string>} `valueChange` - Emitted when the value of the input changes.
 * @property {EventEmitter<void>} `focused` - Emitted when the input is focused.
 * @property {EventEmitter<void>} `blurred` - Emitted when the input is blurred.
 */
@Component({
  selector: "app-input",
  imports: [LucideDynamicIcon],
  templateUrl: "./input.component.html",
  styleUrl: "./input.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => InputComponent),
    },
  ],
  host: { class: "inline-block relative group", tabindex: "-1", "(focus)": "onHostFocus()" },
})
export class InputComponent implements ControlValueAccessor {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly elementRef = inject(ElementRef);
  // ==================== Inputs ===================================================
  public readonly value = model<string>("");
  public readonly name = input<string>("");
  public readonly id = input<string>("");
  public readonly type = input<InputType>("text");
  public readonly min = input<number>();
  public readonly max = input<number>();
  public readonly step = input<number>();
  public readonly minLength = input<number>();
  public readonly maxLength = input<number>();
  public readonly placeholder = input<string>("");
  public readonly icon = input<LucideIcon>();
  public readonly disabled = input(false);
  public readonly readonly = input(false);
  public readonly autocomplete = input<InputAutocomplete>("off");
  public readonly size = input<InputSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly rounded = input(false, { transform: booleanAttribute });
  public readonly fluid = input(false, { transform: booleanAttribute });
  // ==================== Outputs ==================================================
  public readonly focused = output<void>();
  public readonly blurred = output<void>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  private readonly _disabled = signal(false);
  // ==================== Computed =================================================
  protected readonly isDisabled = computed(() => this.disabled() || this._disabled());
  protected readonly inputClass = computed(() => {
    return cn(
      "m-input",
      `m-input-${this.size()}`,
      this.icon() && `m-input-icon-${this.size()}`,
      this.rounded() && "m-input-rounded",
      this.raised() && "m-input-raised",
      this.fluid() && "m-input-fluid",
    );
  });
  protected readonly iconSize = computed(() => formIconSizeMap[this.size()]);
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onHostFocus(): void {
    this.elementRef.nativeElement.querySelector("input")?.focus();
  }
  // ==================== Methods ==================================================

  private onChangeFn: (value: string) => void = () => void 0;
  private onTouchedFn: () => void = () => void 0;
  public writeValue(obj: string): void {
    this.value.set(obj);
  }
  public registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }
  public setDisabledState(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
  }
  protected onBlur() {
    this.onTouchedFn();
    this.blurred.emit();
  }
  protected onChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.value.set(inputElement.value);
    this.onChangeFn(inputElement.value);
  }

  protected onWheel(event: WheelEvent): void {
    event.preventDefault();
  }
}
