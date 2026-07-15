import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  ViewChild,
  ContentChild,
  TemplateRef,
  forwardRef,
  inject,
  ChangeDetectorRef,
  DestroyRef,
  afterNextRender,
  runInInjectionContext,
  Injector,
  booleanAttribute,
  effect,
} from "@angular/core";
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { cn } from "@app/utils";
import { LucideChevronDown, LucideSearch, LucideDynamicIcon } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

type SelectSize = "small" | "medium" | "large";

/**
 * @class SelectComponent
 * @selector app-select
 * @description A custom select component.
 * @property {T[]} `options` - The options of the select.
 * @property {T} `defaultValue` - The default value of the select.
 * @property {string} `optionLabelKey` - The key of the label of the option.
 * @property {string} `optionValueKey` - The key of the value of the option.
 * @property {string} `placeholder` - The placeholder of the select.
 * @property {string} `filterPlaceholder` - The placeholder of the filter.
 * @property {SelectSize} `size` - The size of the select.
 * @property {boolean} `raised` - Whether the select is raised.
 * @property {boolean} `fluid `- Whether the select is fluid.
 * @property {boolean} `disabled` - Whether the select is disabled.
 * @property {boolean} `filter` - Whether the select is filtered.
 * @property {EventEmitter<T>} `selectionChange` - Emitted when the select is changed.
 */
@Component({
  selector: "app-select",
  imports: [NgTemplateOutlet, TranslatePipe, LucideDynamicIcon, TranslatePipe],
  templateUrl: "./select.component.html",
  styleUrl: "./select.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      multi: true,
      useExisting: forwardRef(() => SelectComponent),
    },
  ],
  host: {
    class: "group",
    "(keydown)": "onKeyDown($event)",
  },
})
export class SelectComponent<T> implements ControlValueAccessor {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  // ==================== Inputs ===================================================
  public readonly options = input<T[]>([]);
  public readonly defaultValue = input<T>();
  public readonly optionLabelKey = input<string>("label");
  public readonly optionValueKey = input<string>("value");
  public readonly placeholder = input("Select...");
  public readonly filterPlaceholder = input("Search...");
  // public readonly noResultsText = input("No results found");
  public readonly size = input<SelectSize>("medium");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly fluid = input(false, { transform: booleanAttribute });
  public readonly disabled = input(false, { transform: booleanAttribute });
  public readonly filter = input(false, { transform: booleanAttribute });
  // ==================== Outputs ==================================================
  public readonly selectionChange = output<T>();
  // ==================== View Queries =============================================
  @ContentChild("triggerTemplate") triggerTemplate?: TemplateRef<unknown>;
  @ContentChild("filterTemplate") filterTemplate?: TemplateRef<unknown>;
  @ContentChild("optionTemplate") optionTemplate?: TemplateRef<unknown>;

  @ViewChild("trigger") triggerRef?: ElementRef<HTMLElement>;
  @ViewChild("dropdown") dropdownRef?: ElementRef<HTMLElement>;
  @ViewChild("filterInput") filterInputRef?: ElementRef<HTMLInputElement>;
  // ==================== Constants ================================================
  protected readonly icons = {
    chevronDown: LucideChevronDown,
    search: LucideSearch,
  };
  protected readonly dropdownId = `dropdown-${Math.random().toString(36).slice(2)}`;
  protected readonly optionBaseId = `option-${Math.random().toString(36).slice(2)}`;
  // ==================== State ====================================================
  private hasAppliedDefaultValue = false;
  protected readonly isOpen = signal(false);
  protected readonly filterText = signal("");
  private readonly _writtenValue = signal<T | null>(null);
  protected readonly highlightedIndex = signal(-1);
  private readonly _disabled = signal(false);
  private isDestroyed = false;
  private onChange: (value: string) => void = () => void 0;
  private onTouched: () => void = () => void 0;
  // ==================== Computed =================================================
  protected readonly selectedItem = computed(() => {
    const value = this._writtenValue();
    if (value === null) return null;
    const option =
      this.options().find(o => this.getOptionValue(o) === (value as Record<string, unknown>)[this.optionValueKey()]) ??
      null;
    return option;
  });
  protected readonly isDisabled = computed(() => this.disabled() || this._disabled());
  protected readonly filteredOptions = computed(() => {
    const search = this.filterText().toLowerCase();
    const options = this.options();
    if (!search) {
      return options;
    }
    return options.filter(o => this.getOptionLabel(o).toLowerCase().includes(search));
  });
  protected readonly buttonClasses = computed(() =>
    cn("m-select", `m-select-${this.size()}`, this.raised() && "m-select-raised", this.fluid() && "m-select-fluid"),
  );
  protected readonly optionClass = computed(() => cn("m-select-option", `m-select-option-${this.size()}`));
  get activeDescendant(): string | null {
    if (this.isOpen() && this.highlightedIndex() >= 0) {
      return this.getOptionId(this.highlightedIndex());
    }
    return null;
  }
  // ==================== Lifecycle ================================================
  constructor() {
    this.destroyRef.onDestroy(() => (this.isDestroyed = true));

    effect(() => {
      const defaultValue = this.defaultValue();
      if (defaultValue && !this.hasAppliedDefaultValue && this.selectedItem() === null) {
        this.hasAppliedDefaultValue = true;
        this._writtenValue.set(defaultValue);
        this.onChange(this.getOptionValue(defaultValue));
        this.setHighlightedIndex();
      }
    });
  }
  // ==================== Event Handlers ===========================================
  protected toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }
    if (this.isOpen()) {
      this.closeDropdown();
      return;
    }
    this.openDropdown();
  }
  protected closeDropdown(): void {
    this.isOpen.set(false);
    this.filterText.set("");
    this.onTouched();
    this.setHighlightedIndex();
    const trigger = this.triggerRef?.nativeElement || this.triggerTemplate?.elementRef.nativeElement;
    trigger.focus();
  }
  protected selectOption(option: T): void {
    if (this.isDisabled()) {
      return;
    }
    this._writtenValue.set(option);
    const value = this.getOptionValue(option);
    this.onChange(value);
    this.onTouched();
    this.selectionChange.emit(option);
    this.closeDropdown();
  }
  protected onFilterInput(value: string) {
    this.filterText.set(value);
    this.openDropdown();
    this.highlightedIndex.set(-1);
  }
  protected onPointerMove(payload: { itemIdx: number }): void {
    this.highlightedIndex.set(payload.itemIdx);
  }
  protected onKeyDown(event: KeyboardEvent): void {
    if (this.isDisabled()) {
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.highlightNext();
        if (!this.isOpen()) {
          const option = this.filteredOptions()[this.highlightedIndex()];
          if (option) {
            this.selectOption(option);
          }
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        this.highlightPrevious();
        if (!this.isOpen()) {
          const option = this.filteredOptions()[this.highlightedIndex()];
          if (option) {
            this.selectOption(option);
          }
        }
        break;
      case "Enter":
        event.preventDefault();
        if (this.isOpen() && this.highlightedIndex() >= 0) {
          const option = this.filteredOptions()[this.highlightedIndex()];
          if (option) {
            this.selectOption(option);
          }
        } else if (this.isOpen()) {
          this.closeDropdown();
        }
        break;
      case "Escape":
        if (this.isOpen()) {
          event.preventDefault();
          this.closeDropdown();
        }
        break;
      case "Tab":
        if (this.isOpen()) {
          event.preventDefault();
          this.closeDropdown();
        }
        break;
      case " ":
        if (event.target === this.filterInputRef?.nativeElement) {
          return;
        }
        event.preventDefault();
        this.openDropdown();
        break;

      default:
        if (
          !this.isOpen() &&
          this.filter() &&
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          !event.isComposing
        ) {
          this.openDropdown();
          this.filterText.set(event.key);
        }
        break;
    }
  }
  // ==================== Methods ==================================================
  private openDropdown(): void {
    if (!this.isOpen() && !this.isDisabled()) {
      this.isOpen.set(true);
      runInInjectionContext(this.injector, () => {
        afterNextRender(() => {
          if (!this.isDestroyed) {
            if (this.filterInputRef) {
              this.filterInputRef.nativeElement.focus();
            } else if (this.dropdownRef) {
              const input = this.dropdownRef.nativeElement.querySelector("input");
              input?.focus();
            }
          }
        });
      });
    }
  }
  private scrollToHighlighted(): void {
    if (this.highlightedIndex() < 0 || !this.dropdownRef) {
      return;
    }
    const container = this.dropdownRef.nativeElement;
    const highlightedElement = container.querySelector(`#${this.getOptionId(this.highlightedIndex())}`) as HTMLElement;
    if (highlightedElement) {
      highlightedElement.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
    }
  }
  private highlightNext(): void {
    if (this.filteredOptions().length === 0) {
      return;
    }
    this.highlightedIndex.set(
      this.highlightedIndex() < this.filteredOptions().length - 1 ? this.highlightedIndex() + 1 : 0,
    );
    this.scrollToHighlighted();
  }
  private highlightPrevious(): void {
    if (this.filteredOptions().length === 0) {
      return;
    }
    this.highlightedIndex.set(
      this.highlightedIndex() > 0 ? this.highlightedIndex() - 1 : this.filteredOptions().length - 1,
    );
    this.scrollToHighlighted();
  }
  private setHighlightedIndex() {
    const selectedValue = this.selectedItem() ? this.getOptionValue(this.selectedItem()!) : null;
    const index = selectedValue ? this.options().findIndex(o => this.getOptionValue(o) === selectedValue) : -1;
    this.highlightedIndex.set(index);
  }
  protected isSelected(option: T): boolean {
    const selected = this.selectedItem();
    if (!selected) {
      return false;
    }
    const selectedValue = this.getOptionValue(selected);
    const optionValue = this.getOptionValue(option);
    return selectedValue === optionValue;
  }
  protected getOptionLabel(option: T): string {
    const raw = (option as Record<string, unknown>)[this.optionLabelKey()];
    return raw != null ? String(raw) : "";
  }
  protected getOptionValue(option: T): string {
    const raw = (option as Record<string, unknown>)[this.optionValueKey()];
    return raw != null ? String(raw) : "";
  }
  protected getOptionId(index: number): string {
    return `${this.optionBaseId}-${index}`;
  }
  // ==================== ControlValueAccessor ====================================="
  public writeValue(value: T): void {
    this._writtenValue.set(value != null ? value : null);
    this.cdr.markForCheck();
  }
  public registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  public registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  public setDisabledState(isDisabled: boolean): void {
    this._disabled.set(isDisabled);
    this.cdr.markForCheck();
  }
}
