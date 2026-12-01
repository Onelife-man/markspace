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
type TextareaFieldSizing = "fixed" | "content";

/**
 * # TextareaComponent
 * A textarea component
 *
 * **Inputs:**
 * * `value` - Current value of the textarea. Supports two-way binding.
 * * `name` - Native `name` attribute.
 * * `id` - Native `id` attribute.
 * * `placeholder` - Placeholder text.
 * * `disabled` - Whether the textarea is disabled.
 * * `readonly` - Whether the textarea is readonly.
 * * `cols` - Native `cols` attribute.
 * * `rows` - Native `rows` attribute.
 * * `size` - Visual size preset. Defaults to `"medium"`. (`'small' | 'medium' | 'large'`).
 * * `height` - Explicit CSS height (e.g. `200px`, `10rem`).
 * * `minHeight` - Minimum CSS height (e.g. `200px`, `10rem`).
 * * `maxHeight` - Maximum CSS height (e.g. `200px`, `10rem`).
 * * `fieldSizing` - Field-sizing behavior (`"fixed"` or `"content"`). `fixed` | `content`.
 * * `fluid` - Stretches the textarea to fill the container width.
 * * `resize` - Whether the user can resize the textarea. Defaults to `false`.
 * * `raised` - Whether the textarea is raised.
 *
 * **Outputs:**
 * * `valueChange` - Emitted when the value of the textarea changes.
 * * `focused` - Emitted when the textarea is focused.
 * * `blurred` - Emitted when the textarea is blurred.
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
  public readonly height = input<string | null>(null);
  public readonly minHeight = input<string | null>(null);
  public readonly maxHeight = input<string | null>(null);
  public readonly fieldSizing = input<TextareaFieldSizing | null>(null);
  public readonly fluid = input(false, { transform: booleanAttribute });
  public readonly resize = input(false, { transform: booleanAttribute });
  public readonly raised = input(false, { transform: booleanAttribute });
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
      this.raised() && "m-textarea-raised",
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
