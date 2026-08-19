import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from "@angular/core";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import type { ColumnNode } from "@app/types/columns.types";
import { type ID } from "@app/types/common.types";
import type { GroupNode } from "@app/types/groups.types";
import type { PageNode } from "@app/types/pages.types";
import { type LocationSelection, type Step } from "@app/types/popup.types";
import { LucideCheck, LucideChevronRight, LucidePanelTop, LucideColumns2, LucideFolder } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-location-picker",
  imports: [
    ButtonComponent,
    LucideCheck,
    LucideChevronRight,
    LucidePanelTop,
    LucideColumns2,
    LucideFolder,
    TranslatePipe,
  ],
  templateUrl: "./location-picker.component.html",
  styleUrl: "./location-picker.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "flex flex-col gap-1 flex-1",
  },
})
export class LocationPickerComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly pages = input.required<PageNode[]>();
  public readonly columns = input.required<ColumnNode[]>();
  public readonly groups = input.required<GroupNode[]>();
  public readonly initialSelection = input<LocationSelection | null>(null);
  // ==================== Outputs ==================================================
  public readonly selectionChange = output<LocationSelection | null>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { chevronRight: LucideChevronRight };
  // ==================== State ====================================================
  protected readonly step = signal<Step>("page");
  protected readonly selectedPageId = signal<ID | null>(null);
  protected readonly selectedColumnId = signal<ID | null>(null);
  protected readonly selectedGroupId = signal<ID | null>(null);
  protected readonly groupPath = signal<string[]>([]);
  // ==================== Computed =================================================
  protected readonly pagesMap = computed(() => new Map(this.pages().map(p => [p.id, p])));
  protected readonly columnsMap = computed(() => new Map(this.columns().map(c => [c.id, c])));
  protected readonly groupsMap = computed(() => new Map(this.groups().map(g => [g.id, g])));
  protected readonly selectedPage = computed(() => {
    const id = this.selectedPageId();
    return id ? this.pagesMap().get(id) : null;
  });
  protected readonly selectedColumn = computed(() => {
    const id = this.selectedColumnId();
    return id ? this.columnsMap().get(id) : null;
  });
  protected readonly selectedGroup = computed(() => {
    const id = this.selectedGroupId();
    return id ? this.groupsMap().get(id) : null;
  });
  protected readonly groupPathNodes = computed(() =>
    this.groupPath()
      .map(id => this.groupsMap().get(id))
      .filter((g): g is GroupNode => g !== undefined),
  );
  protected readonly currentDrillGroup = computed(() => {
    const path = this.groupPath();
    if (path.length === 0) return null;
    return this.groupsMap().get(path[path.length - 1]) ?? null;
  });

  protected readonly pagesList = computed(() => this.pages().sort((a, b) => a.index - b.index));
  protected readonly columnsList = computed(() => {
    const page = this.selectedPage();
    if (!page) return [];
    return page.columnsIds.map(id => this.columnsMap().get(id)).filter((c): c is ColumnNode => c !== undefined);
  });
  protected readonly groupsList = computed(() => {
    const path = this.groupPath();

    if (path.length === 0) {
      const column = this.selectedColumn();
      if (!column) return [];
      return column.groupsIds.map(id => this.groupsMap().get(id)).filter((g): g is GroupNode => g !== undefined);
    }

    const currentGroupId = path[path.length - 1];
    const currentGroup = this.groupsMap().get(currentGroupId);
    if (!currentGroup) return [];
    return currentGroup.childIds
      .filter(child => child.type === "group")
      .map(child => this.groupsMap().get(child.id))
      .filter((g): g is GroupNode => g !== undefined);
  });

  protected hasChildGroups(payload: { group: GroupNode }): boolean {
    return payload.group.childIds.some(child => child.type === "group");
  }

  protected readonly isDone = computed(
    () => !!this.selectedPage() && !!this.selectedColumn() && !!this.selectedGroup(),
  );
  // ==================== Lifecycle ================================================
  constructor() {
    effect(() => {
      const selection = this.initialSelection();
      if (!selection) return;

      const { pageId, columnId, groupPath, groupId } = selection;

      if (
        !this.pagesMap().has(pageId) ||
        !this.columnsMap().has(columnId) ||
        !this.groupsMap().has(groupId) ||
        groupPath.some(id => !this.groupsMap().has(id))
      ) {
        return;
      }

      this.selectedPageId.set(pageId);
      this.selectedColumnId.set(columnId);
      this.selectedGroupId.set(groupId);
      this.groupPath.set(groupPath);
      this.selectionChange.emit({
        pageId,
        columnId,
        groupPath,
        groupId,
      });
    });
  }
  // ==================== Event Handlers ===========================================
  protected selectPage(payload: { page: PageNode }): void {
    this.selectedPageId.set(payload.page.id);
    this.selectedColumnId.set(null);
    this.selectedGroupId.set(null);
    this.step.set("column");
    this.selectionChange.emit(null);
  }

  protected selectColumn(payload: { column: ColumnNode }): void {
    this.selectedColumnId.set(payload.column.id);
    this.selectedGroupId.set(null);
    this.step.set("group");
    this.selectionChange.emit(null);
  }

  protected selectGroup(payload: { group: GroupNode }): void {
    const pageId = this.selectedPageId();
    const columnId = this.selectedColumnId();
    const groupPath = this.groupPath();
    if (!pageId || !columnId) return;
    this.selectedGroupId.set(payload.group.id);
    this.selectionChange.emit({
      pageId,
      columnId,
      groupPath,
      groupId: payload.group.id,
    });
  }

  protected drillIntoGroup(payload: { group: GroupNode }): void {
    this.groupPath.update(path => [...path, payload.group.id]);
    this.selectedGroupId.set(null);
    this.selectionChange.emit(null);
  }

  protected popGroupPathTo(payload: { index: number }): void {
    this.groupPath.update(path => path.slice(0, payload.index));
    this.selectedGroupId.set(null);
    this.selectionChange.emit(null);
  }

  protected navigateTo(payload: { step: Step }): void {
    this.step.set(payload.step);
    if (payload.step === "page") {
      this.selectedPageId.set(null);
      this.selectedColumnId.set(null);
      this.selectedGroupId.set(null);
      this.groupPath.set([]);
    } else if (payload.step === "column") {
      this.selectedColumnId.set(null);
      this.selectedGroupId.set(null);
      this.groupPath.set([]);
    } else if (payload.step === "group") {
      this.selectedGroupId.set(null);
      this.groupPath.set([]);
    }
    this.selectionChange.emit(null);
  }

  protected reset(): void {
    this.navigateTo({ step: "page" });
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
