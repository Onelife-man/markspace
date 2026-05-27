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
import { NG_VALUE_ACCESSOR, ReactiveFormsModule, type ControlValueAccessor } from "@angular/forms";
import {
  formIconSizeClass,
  formIconSizeMap,
  formSizeClasses,
  paddingLeftClasses,
} from "@app/constants/forms.constants";
import type { InputAutocomplete, InputSize, InputType } from "@app/types/forms";
import { cn } from "@app/utils";
import { type LucideIcon, LucideDynamicIcon } from "@lucide/angular";

/**
 * @class InputComponent
 * @selector app-input
 * @description A custom input component.
 * @property {string} `value` - The value of the input.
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
  imports: [ReactiveFormsModule, LucideDynamicIcon],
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
  private readonly formDisabled = signal(false);
  // ==================== Computed =================================================
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly inputClass = computed(() => {
    return cn(
      "border outline-none transition-all",
      "bg-white border-primary-300 text-primary-900 placeholder:text-primary-400 dark:bg-primary-800 dark:border-primary-600 dark:text-primary-100 dark:placeholder:text-primary-500 hover:border-primary-400 dark:hover:border-primary-500 focus-visible:outline-none focus-visible:border-accent-500 focus-visible:ring-2 focus-visible:ring-accent-500/20 dark:focus-visible:border-accent-400 dark:focus-visible:ring-accent-400/25",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      "read-only:bg-primary-50 read-only:border-primary-200 read-only:text-primary-500 read-only:cursor-default dark:read-only:bg-primary-900/50 dark:read-only:border-primary-700 dark:read-only:text-primary-500",
      this.rounded() ? "rounded-full" : "rounded-sm",
      this.raised() ? "shadow-sm" : "",
      this.fluid() ? "w-full" : "",
      formSizeClasses[this.size()],
      this.icon() ? paddingLeftClasses[this.size()] : "",
      "group-[.ng-invalid.ng-touched]:border-danger-500",
      "group-[.ng-invalid.ng-touched]:focus-visible:ring-danger-500/20",
      "dark:group-[.ng-invalid.ng-touched]:border-danger-400",
      "dark:group-[.ng-invalid.ng-touched]:focus-visible:ring-danger-400/25",
      "group-[.ng-valid.ng-touched]:border-success-500",
      "group-[.ng-valid.ng-touched]:focus-visible:ring-success-500/20",
      "dark:group-[.ng-valid.ng-touched]:border-success-400",
      "dark:group-[.ng-valid.ng-touched]:focus-visible:ring-success-400/25",
    );
  });
  protected readonly iconSize = computed(() => formIconSizeMap[this.size()]);
  protected readonly iconClass = computed(() =>
    cn("absolute top-1/2 -translate-y-1/2", formIconSizeClass[this.size()]),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onHostFocus(): void {
    this.elementRef.nativeElement.querySelector("input")?.focus();
  }
  // ==================== Methods ==================================================

  private onChangeFn: (value: unknown) => void = () => {
    /* empty */
  };
  private onTouchedFn: () => void = () => {
    /* empty */
  };
  public writeValue(obj: string): void {
    this.value.set(obj);
  }
  public registerOnChange(fn: () => void): void {
    this.onChangeFn = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }
  public setDisabledState?(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
  protected onChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.value.set(inputElement.value);
    this.onChangeFn(inputElement.value);
    this.onTouchedFn();
  }
}
