import type { ElementRef } from "@angular/core";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import { cn } from "@app/utils/tailwind.utils";

/**
 * @class FileUploadComponent
 * @selector app-file-upload
 * @description A custom file upload component.
 * @property {string} `id` - The id of the file upload.
 * @property {string} `name` - The name of the file upload.
 * @property {string} `accept` - The accept of the file upload.
 * @property {boolean} `multiple` - Whether the file upload is multiple.
 * @property {boolean} `disabled` - Whether the file upload is disabled.
 * @property {EventEmitter<FileList | null>} `changed` - Emitted when the file upload is changed.
 */
@Component({
  selector: "app-file-upload",
  imports: [],
  templateUrl: "./file-upload.component.html",
  styleUrl: "./file-upload.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent implements ControlValueAccessor {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly id = input<string>("");
  public readonly name = input<string>("");
  public readonly accept = input<string>("");
  public readonly multiple = input<boolean>(false);
  public readonly disabled = input(false, { transform: booleanAttribute });
  // ==================== Outputs ==================================================
  public readonly changed = output<FileList | null>();
  // ==================== View Queries =============================================
  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>("fileInput");
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly value = signal<FileList | null>(null);
  private readonly _disabled = signal<boolean>(false);
  // ==================== Computed =================================================
  protected readonly class = computed(() =>
    cn(
      "text-base leading-4.5",
      "text-secondary-500 dark:text-secondary-400",
      "bg-secondary-500/10 dark:bg-secondary-400/10",
      "rounded-sm",
      "file:text-white dark:file:text-white dark:file:text-shadow-[0_1px_1px_var(--color-secondary-900)]",
      "file:bg-accent-500 dark:file:bg-accent-400",
      "file:px-4 file:py-2 file:rounded-sm file:mr-2",
      "file:border file:border-accent-500 dark:file:border-accent-400",
      "file:cursor-pointer",

      "not-aria-disabled:hover:file:border-accent-400 dark:not-aria-disabled:hover:file:border-accent-300",
      "not-aria-disabled:hover:file:bg-accent-400 dark:not-aria-disabled:hover:file:bg-accent-300",
      "not-aria-disabled:active:file:border-accent-600 dark:not-aria-disabled:active:file:border-accent-500",
      "not-aria-disabled:active:file:bg-accent-600 dark:not-aria-disabled:active:file:bg-accent-500",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-accent-600 dark:focus-visible:ring-accent-500 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black",

      "aria-disabled:opacity-50 aria-disabled:cursor-not-allowed",
    ),
  );
  protected readonly isDisabled = computed(() => this._disabled() || this.disabled());
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onChanged(event: Event): void {
    const files = (event.target as HTMLInputElement).files;

    this.value.set(files);
    this.onChangeFn(files);
    this.changed.emit(files);
  }
  protected onBlur(): void {
    this.onTouchedFn();
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
  private onChangeFn: (value: FileList | null) => void = () => void 0;
  private onTouchedFn: () => void = () => void 0;
  public writeValue(value: FileList | null): void {
    this.value.set(value);

    if (!value || value.length === 0) {
      const el = this.fileInput()?.nativeElement;
      if (el) el.value = "";
    }
  }
  public registerOnChange(fn: (value: FileList | null) => void): void {
    this.onChangeFn = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }
  public setDisabledState?(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
  }
}
