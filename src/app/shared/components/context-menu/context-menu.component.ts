import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  inject,
  output,
  signal,
  viewChildren,
} from "@angular/core";
import { ContextMenuService } from "@app/core/services/context-menu.service";
import type { ContextMenuPayloadMap, ContextMenuSection, ContextMenuTarget } from "@app/types/context-menu.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideDynamicIcon } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-context-menu",
  imports: [TranslatePipe, LucideDynamicIcon],
  templateUrl: "./context-menu.component.html",
  styleUrl: "./context-menu.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      "relative text-base z-50 block min-w-40 overflow-hidden rounded-sm border border-solid border-primary-200 bg-white text-primary-600 shadow-sm select-none dark:border-primary-600 dark:bg-primary-700 dark:text-primary-300",
    role: "menu",
    "(keydown)": "onKeyDown($event)",
  },
})
export class ContextMenuComponent<T extends ContextMenuTarget> {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly contextMenuService = inject(ContextMenuService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  public readonly itemClicked = output<void>();
  public readonly sectionsLoaded = output<void>();
  // ==================== View Queries =============================================
  private readonly menuItemsRef = viewChildren<ElementRef<HTMLElement>>("menuItem");
  // ==================== Constants ================================================
  // ==================== State ====================================================
  public readonly contextTarget = signal<T | undefined>(undefined);
  public readonly payload = signal<ContextMenuPayloadMap[T] | undefined>(undefined);
  private readonly activeSectionIdx = signal(0);
  private readonly activeItemIdx = signal(0);
  protected readonly sections = signal<ContextMenuSection<T>[]>([]);
  // ==================== Computed =================================================
  protected buttonClasses(payload: { sectionIdx: number; itemIdx: number }): string {
    return cn(
      "flex w-full cursor-pointer items-center justify-start gap-1 border-none px-2 py-1 transition-colors outline-none",
      {
        "text-white bg-accent-600 dark:bg-accent-500": this.isActive(payload),
      },
    );
  }
  // ==================== Lifecycle ================================================
  constructor() {
    afterNextRender(() => this.loadSections());
  }
  // ==================== Event Handlers ===========================================
  protected onItemClick(itemAction: (payload: ContextMenuPayloadMap[T]) => void): void {
    const payload = this.payload();
    if (!payload) {
      return;
    }

    itemAction(payload);
    this.itemClicked.emit();
  }
  protected onPointerMove(payload: { sectionIdx: number; itemIdx: number }) {
    this.focusItemByIndex({ sectionIdx: payload.sectionIdx, itemIdx: payload.itemIdx });
  }
  protected onKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.focusNext();
        break;

      case "ArrowUp":
        event.preventDefault();
        this.focusPrevious();
        break;

      case "Enter":
        event.preventDefault();
        this.invokeActiveAction();
        this.itemClicked.emit();
        break;

      case " ":
        event.preventDefault();
        break;

      case "Escape":
      case "Tab":
        event.preventDefault();
        this.itemClicked.emit();
        break;
    }
  }
  // ==================== Methods ===========================================
  private async loadSections(): Promise<void> {
    const target = this.contextTarget();
    if (!target) {
      return;
    }
    const sections = await this.contextMenuService.config[target]();
    this.sections.set(sections);
    this.sectionsLoaded.emit();
    setTimeout(() => this.menuItemsRef()[0]?.nativeElement.focus(), 0);
  }
  protected isActive(payload: { sectionIdx: number; itemIdx: number }): boolean {
    return this.activeSectionIdx() === payload.sectionIdx && this.activeItemIdx() === payload.itemIdx;
  }
  private focusItemByIndex(payload: { sectionIdx: number; itemIdx: number }): void {
    const sections = this.sections();
    if (sections.length === 0) {
      return;
    }

    const sectionIdx = Math.max(0, Math.min(payload.sectionIdx, sections.length - 1));
    const section = sections[sectionIdx];
    if (section.length === 0) {
      return;
    }

    const itemIdx = Math.max(0, Math.min(payload.itemIdx, section.length - 1));

    this.activeSectionIdx.set(sectionIdx);
    this.activeItemIdx.set(itemIdx);
    const flatIndex = sections.slice(0, sectionIdx).reduce((acc, s) => acc + s.length, 0) + itemIdx;

    this.menuItemsRef()[flatIndex]?.nativeElement.focus();
  }
  private focusNext() {
    const sections = this.sections();
    if (!sections.length) {
      return;
    }

    const activeSectionIdx = this.activeSectionIdx();
    const activeItemIdx = this.activeItemIdx();
    const activeSection = sections[activeSectionIdx];
    if (!activeSection?.length) {
      return;
    }

    if (activeItemIdx < activeSection.length - 1) {
      this.focusItemByIndex({ sectionIdx: activeSectionIdx, itemIdx: activeItemIdx + 1 });
    } else if (activeSectionIdx < sections.length - 1) {
      this.focusItemByIndex({ sectionIdx: activeSectionIdx + 1, itemIdx: 0 });
    } else {
      this.focusItemByIndex({ sectionIdx: 0, itemIdx: 0 });
    }
  }
  private focusPrevious() {
    const sections = this.sections();
    if (!sections.length) {
      return;
    }

    const activeSectionIdx = this.activeSectionIdx();
    const activeItemIdx = this.activeItemIdx();
    const activeSection = sections[activeSectionIdx];
    if (!activeSection?.length) {
      return;
    }

    if (activeItemIdx > 0) {
      this.focusItemByIndex({ sectionIdx: activeSectionIdx, itemIdx: activeItemIdx - 1 });
    } else if (activeItemIdx === 0 && activeSectionIdx > 0) {
      this.focusItemByIndex({ sectionIdx: activeSectionIdx - 1, itemIdx: sections[activeSectionIdx - 1].length - 1 });
    } else {
      this.focusItemByIndex({ sectionIdx: sections.length - 1, itemIdx: sections[sections.length - 1].length - 1 });
    }
  }
  private invokeActiveAction(): void {
    const payload = this.payload();
    if (!payload) {
      return;
    }

    const item = this.sections()[this.activeSectionIdx()]?.[this.activeItemIdx()];
    item?.action(payload);
  }
}
