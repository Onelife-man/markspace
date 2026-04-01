import { NgTemplateOutlet, NgClass } from "@angular/common";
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
  type OnInit,
  DestroyRef,
  afterNextRender,
  runInInjectionContext,
  Injector,
  booleanAttribute,
} from "@angular/core";
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { LucideChevronDown, LucideSearch, LucideDynamicIcon } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import { NgClickOutsideDirective } from "ng-click-outside2";

@Component({
  selector: "app-select",
  imports: [NgClickOutsideDirective, NgTemplateOutlet, TranslatePipe, NgClass, LucideDynamicIcon],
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
})
export class SelectComponent<T> implements ControlValueAccessor, OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  public readonly icons = {
    chevronDown: LucideChevronDown,
    search: LucideSearch,
  };

  public readonly options = input<T[]>([]);
  public readonly defaultValue = input<T>();
  public readonly optionLabelKey = input<string>("label");
  public readonly optionValueKey = input<string>("value");
  // public readonly placeholder = input("Select...");
  // public readonly filterPlaceholder = input("Search...");
  // public readonly noResultsText = input("No results found");
  public readonly disabled = input(false, { transform: booleanAttribute });
  public readonly filter = input(false, { transform: booleanAttribute });

  public readonly selectionChange = output<T>();

  // Custom templates
  @ContentChild("triggerTemplate") triggerTemplate?: TemplateRef<unknown>;
  @ContentChild("filterTemplate") filterTemplate?: TemplateRef<unknown>;
  @ContentChild("optionTemplate") optionTemplate?: TemplateRef<unknown>;

  @ViewChild("trigger") triggerRef?: ElementRef<HTMLElement>;
  @ViewChild("dropdown") dropdownRef?: ElementRef<HTMLElement>;
  @ViewChild("filterInput") filterInputRef?: ElementRef<HTMLInputElement>;

  // State
  public readonly isOpen = signal(false);
  public readonly filterText = signal("");
  public readonly selectedItem = signal<T | null>(null);
  public readonly highlightedIndex = signal(-1);
  private readonly _disabledByForm = signal(false);
  public readonly isDisabled = computed(() => this.disabled() || this._disabledByForm());
  private isDestroyed = false;

  // Unique IDs for accessibility
  public readonly dropdownId = `dropdown-${Math.random().toString(36).slice(2)}`;
  public readonly optionBaseId = `option-${Math.random().toString(36).slice(2)}`;

  // ControlValueAccessor callbacks
  private onChange: (value: unknown) => void = () => {
    /* empty */
  };
  private onTouched: () => void = () => {
    /* empty */
  };

  // ---------- Computed ----------

  public readonly filteredOptions = computed(() => {
    const search = this.filterText().toLowerCase();
    const options = this.options();
    if (!search) {
      return options;
    }
    return options.filter(o => this.getOptionLabel(o).toLowerCase().includes(search));
  });

  get activeDescendant(): string | null {
    if (this.isOpen() && this.highlightedIndex() >= 0) {
      return this.getOptionId(this.highlightedIndex());
    }
    return null;
  }

  constructor() {
    this.destroyRef.onDestroy(() => (this.isDestroyed = true));
  }

  ngOnInit(): void {
    const defaultValue = this.defaultValue();
    this.selectedItem.set(defaultValue ? defaultValue : null);
  }

  // ---------- Public methods ----------
  public toggleDropdown(): void {
    if (this.disabled()) {
      return;
    }
    if (this.isOpen()) {
      this.closeDropdown();
      return;
    }
    this.openDropdown();
  }

  private openDropdown(): void {
    if (!this.isOpen() && !this.disabled()) {
      this.isOpen.set(true);
      this.highlightedIndex.set(-1);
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

  public closeDropdown(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.filterText.set("");
      this.onTouched();
      this.triggerRef?.nativeElement.focus();
    }
  }

  public selectOption(option: T): void {
    if (this.disabled()) {
      return;
    }
    this.selectedItem.set(option);
    const value = this.getOptionValue(option);
    this.onChange(value);
    this.selectionChange.emit(option);
    this.closeDropdown();
  }

  public isSelected(option: T): boolean {
    const selected = this.selectedItem();
    if (!selected) {
      return false;
    }
    const selectedValue = this.getOptionValue(selected);
    const optionValue = this.getOptionValue(option);
    return selectedValue === optionValue;
  }

  public getOptionLabel(option: T): string {
    return String((option as Record<string, unknown>)[this.optionLabelKey()]);
  }

  public getOptionValue(option: T): string {
    return String((option as Record<string, unknown>)[this.optionValueKey()]);
  }

  public getOptionId(index: number): string {
    return `${this.optionBaseId}-${index}`;
  }

  // ---------- Filter handling ----------
  public onFilterInput(value: string) {
    this.filterText.set(value);
    this.openDropdown();
    this.highlightedIndex.set(-1);
  }

  // ---------- Keyboard navigation ----------
  public onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) {
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.openDropdown();
        this.highlightNext();
        break;
      case "ArrowUp":
        event.preventDefault();
        if (this.isOpen()) {
          this.highlightPrevious();
        } else {
          this.openDropdown();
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
        event.preventDefault();
        this.closeDropdown();
        break;
      case "Tab":
        this.closeDropdown();
        break;

      default:
        if (!this.isOpen() && event.key.length === 1) {
          this.openDropdown();
        }
        break;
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

  // ---------- ControlValueAccessor implementation ----------
  writeValue(value: unknown): void {
    if (value !== null && value !== undefined) {
      const option = this.options().find(opt => this.getOptionValue(opt) === String(value));
      this.selectedItem.set(option ?? null);
    } else {
      this.selectedItem.set(null);
    }
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this._disabledByForm.set(isDisabled);
    this.cdr.markForCheck();
  }
}
