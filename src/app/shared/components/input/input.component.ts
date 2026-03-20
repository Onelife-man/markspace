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
  signal,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, ReactiveFormsModule, type ControlValueAccessor } from "@angular/forms";
import { formIconSizeClass, formIconSizeMap, formSizeClasses, paddingLeftClasses } from "@app/constants";
import type { InputAutocomplete, InputSize, InputType } from "@app/types/forms";
import { cn } from "@app/utils";
import { LucideAngularModule, type LucideIconData } from "lucide-angular";

/**
 * @class InputComponent
 * @selector app-input
 * @description A custom input component.
 * @property {string} `value` - The value of the input.
 * @property {string} `id` - The id of the input.
 * @property {InputType} `type` - The type of the input.
 * @property {string} `placeholder` - The placeholder of the input.
 * @property {LucideIconData} `icon` - The icon of the input.
 * @property {boolean} `disabled` - Whether the input is disabled.
 * @property {boolean} `readonly` - Whether the input is readonly.
 * @property {InputAutocomplete} `autocomplete` - The autocomplete of the input.
 * @property {InputSize} `size` - The size of the input.
 * @property {boolean} `raised` - Whether the input is raised.
 * @property {boolean} `rounded` - Whether the input is rounded.
 * @property {boolean} `fluid` - Whether the input is fluid.
 */
@Component({
  selector: "app-input",
  imports: [ReactiveFormsModule, LucideAngularModule],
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
  public readonly placeholder = input<string>("");
  public readonly icon = input<LucideIconData>();
  public readonly disabled = input(false);
  public readonly readonly = input(false);
  public readonly autocomplete = input<InputAutocomplete>("off");
  public readonly size = input<InputSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly rounded = input(false, { transform: booleanAttribute });
  public readonly fluid = input(false, { transform: booleanAttribute });
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  private readonly formDisabled = signal(false);
  // ==================== Computed =================================================
  protected readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  protected readonly inputClass = computed(() => {
    return cn(
      "border outline-none transition-all",
      "bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-100 dark:placeholder:text-gray-500 hover:border-gray-400 dark:hover:border-gray-500 focus-visible:outline-none focus-visible:border-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-500/20 dark:focus-visible:border-indigo-400 dark:focus-visible:ring-indigo-400/25",
      "disabled:bg-gray-100 disabled:border-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-900 dark:disabled:border-gray-700 dark:disabled:text-gray-600",
      "read-only:bg-gray-50 read-only:border-gray-200 read-only:text-gray-500 read-only:cursor-default dark:read-only:bg-gray-900/50 dark:read-only:border-gray-700 dark:read-only:text-gray-500",
      this.rounded() ? "rounded-full" : "rounded-sm",
      this.raised() ? "shadow-sm" : "",
      this.fluid() ? "w-full" : "",
      formSizeClasses[this.size()],
      this.icon() ? paddingLeftClasses[this.size()] : "",
      "group-[.ng-invalid.ng-touched]:border-red-500",
      "group-[.ng-invalid.ng-touched]:focus-visible:ring-red-500/20",
      "dark:group-[.ng-invalid.ng-touched]:border-red-400",
      "dark:group-[.ng-invalid.ng-touched]:focus-visible:ring-red-400/25",
      "group-[.ng-valid.ng-touched]:border-emerald-500",
      "group-[.ng-valid.ng-touched]:focus-visible:ring-emerald-500/20",
      "dark:group-[.ng-valid.ng-touched]:border-emerald-400",
      "dark:group-[.ng-valid.ng-touched]:focus-visible:ring-emerald-400/25",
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
