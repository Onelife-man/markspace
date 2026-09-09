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
import { cn } from "@app/utils/tailwind.utils";

type TextareaSize = "small" | "medium" | "large";

/**
 * @class TextareaComponent
 * @selector app-textarea
 * @description A textarea component
 * @property {string} `value` - The value of the textarea.
 * @property {string} `name` - The name of the textarea.
 * @property {string} `id` - The id of the textarea.
 * @property {string} `placeholder` - The placeholder of the textarea.
 * @property {boolean} `disabled` - Whether the textarea is disabled.
 * @property {boolean} `readonly` - Whether the textarea is readonly.
 * @property {number} `cols` - The cols of the textarea.
 * @property {number} `rows` - The rows of the textarea.
 * @property {TextareaSize} `size` - The size of the textarea.
 * @property {boolean} `raised` - Whether the textarea is raised.
 * @property {boolean} `fluid` - Whether the textarea is fluid.
 * @property {EventEmitter<string>} `valueChange` - Emitted when the value of the textarea changes.
 * @property {EventEmitter<void>} `focused` - Emitted when the textarea is focused.
 * @property {EventEmitter<void>} `blurred` - Emitted when the textarea is blurred.
 */
@Component({
  selector: "app-textarea",
  imports: [],
  templateUrl: "./textarea.component.html",
  styleUrl: "./textarea.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => TextareaComponent),
    },
  ],
  host: { class: "block relative group", tabindex: "-1", "(focus)": "onHostFocus()" },
})
export class TextareaComponent implements ControlValueAccessor {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly elementRef = inject(ElementRef);
  // ==================== Inputs ===================================================
  public readonly value = model<string>("");
  public readonly name = input<string>("");
  public readonly id = input<string>("");
  public readonly placeholder = input<string>("");
  public readonly disabled = input(false);
  public readonly readonly = input(false);
  public readonly cols = input<number>();
  public readonly rows = input<number>();
  public readonly size = input<TextareaSize>("medium");
  public readonly fluid = input(false, { transform: booleanAttribute });
  public readonly resize = input(false, { transform: booleanAttribute });
  // ==================== Outputs ==================================================
  public readonly focused = output<void>();
  public readonly blurred = output<void>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  private readonly _disabled = signal(false);
  // ==================== Computed =================================================
  protected readonly isDisabled = computed(() => this.disabled() || this._disabled());
  protected readonly textareaClass = computed(() =>
    cn(
      "m-textarea",
      `m-textarea-${this.size()}`,
      this.fluid() && "m-textarea-fluid",
      this.resize() === false && "resize-none",
    ),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onHostFocus(): void {
    this.elementRef.nativeElement.querySelector("textarea")?.focus();
  }
  protected onBlur() {
    this.onTouchedFn();
    this.blurred.emit();
  }
  protected onChange(event: Event): void {
    const textareaElement = event.target as HTMLTextAreaElement;
    this.value.set(textareaElement.value);
    this.onChangeFn(textareaElement.value);
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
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
  public setDisabledState?(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
  }
}
