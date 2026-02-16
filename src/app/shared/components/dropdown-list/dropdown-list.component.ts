import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from "@angular/core";

export interface DropdownItem<T> {
  label: string;
  value: T;
}

let nextDropdownId = 0;

@Component({
  selector: "app-dropdown-list",
  imports: [],
  templateUrl: "./dropdown-list.component.html",
  styleUrl: "./dropdown-list.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownListComponent<T> {
  public readonly items = input<readonly DropdownItem<T>[]>([]);
  public readonly defaultValue = input<T>();
  public readonly label = input("Choose an option");
  public readonly placeholder = input("Select...");
  public readonly valueSelected = output<T>();
  public readonly selectedValue = signal<T | undefined>(undefined);
  public readonly isOpen = signal(false);
  public readonly selectId = `dropdown-list-${nextDropdownId++}`;
  public readonly selectedLabel = computed(() => {
    const value = this.selectedValue() || this.defaultValue() || "";
    const selectedItem = this.items().find(item => item.value === value);
    return selectedItem?.label ?? this.placeholder();
  });

  constructor() {
    effect(() => {
      const defaultValue = this.defaultValue();
      console.log("Default value changed:", defaultValue);
    });
  }

  toggleMenu(): void {
    this.isOpen.update(value => !value);
  }

  closeMenu(): void {
    this.isOpen.set(false);
  }

  selectItem(value: T): void {
    this.selectedValue.set(value);
    this.valueSelected.emit(value);
    this.closeMenu();
  }
}
