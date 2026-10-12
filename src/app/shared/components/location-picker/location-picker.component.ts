import { ButtonComponent } from "../button/button.component";
import { NgTemplateOutlet } from "@angular/common";
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
  type Signal,
} from "@angular/core";
import type { ColumnNode } from "@app/types/columns.types";
import type { EntityType, ID } from "@app/types/common.types";
import type { LocationPickerDialogResult } from "@app/types/dialog.types";
import type { GroupNode } from "@app/types/groups.types";
import type { PageNode } from "@app/types/pages.types";
import { LucideChevronDown, LucideChevronRight, LucideFolder } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

interface TreeNode {
  id: ID;
  type: EntityType;
  title: string;
  index?: number;
  disabled: boolean;
  selectable: boolean;
  children: TreeNode[];
}

@Component({
  selector: "app-location-picker",
  imports: [NgTemplateOutlet, ButtonComponent, TranslatePipe, LucideFolder],
  templateUrl: "./location-picker.component.html",
  styleUrl: "./location-picker.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "block" },
})
export class LocationPickerComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  // ==================== Inputs ===================================================
  public readonly pages = input.required<PageNode[]>();
  public readonly columns = input.required<ColumnNode[]>();
  public readonly groups = input.required<GroupNode[]>();
  public readonly initialSelection = input<LocationPickerDialogResult | null>(null);
  public readonly allowedTargetTypes = input<EntityType[]>(["column", "group"]);
  public readonly selectedEntitiesIdsMap = input<ReadonlySet<ID>>(new Set());
  // ==================== Outputs ==================================================
  public readonly selectionChange = output<LocationPickerDialogResult | null>();
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = {
    chevronRight: LucideChevronRight,
    chevronDown: LucideChevronDown,
  };
  // ==================== State ====================================================
  protected readonly selectedEntity = signal<{ id: ID; type: EntityType } | null>(null);
  protected readonly expandedIds = signal<ReadonlySet<ID>>(new Set());
  // ==================== Computed =================================================
  protected readonly tree: Signal<TreeNode[]> = computed(() => {
    const columnsMap = new Map(this.columns().map(c => [c.id, c]));
    const groupsMap = new Map(this.groups().map(g => [g.id, g]));
    const disabledIds = this.selectedEntitiesIdsMap();
    const allowed = this.allowedTargetTypes();

    const buildGroup = (group: GroupNode): TreeNode => {
      const disabled = disabledIds.has(group.id);
      return {
        id: group.id,
        type: "group",
        title: group.title,
        disabled,
        selectable: allowed.includes("group"),
        children: disabled
          ? []
          : group.childIds.flatMap(c => {
              const child = c.type === "group" ? groupsMap.get(c.id) : undefined;
              return child ? [buildGroup(child)] : [];
            }),
      };
    };

    const buildColumn = (column: ColumnNode): TreeNode => {
      const disabled = disabledIds.has(column.id);
      return {
        id: column.id,
        type: "column",
        title: "",
        index: column.index,
        disabled,
        selectable: allowed.includes("column"),
        children: disabled
          ? []
          : column.groupsIds.flatMap(id => {
              const group = groupsMap.get(id);
              return group ? [buildGroup(group)] : [];
            }),
      };
    };

    return this.pages().map(page => {
      const disabled = disabledIds.has(page.id);
      return {
        id: page.id,
        type: "page",
        title: page.title,
        disabled,
        selectable: allowed.includes("page"),
        children: disabled
          ? []
          : page.columnsIds.flatMap(id => {
              const column = columnsMap.get(id);
              return column ? [buildColumn(column)] : [];
            }),
      };
    });
  });
  private readonly nodeIndex = computed(() => {
    const index = new Map<ID, { node: TreeNode; parentId: ID | null }>();
    const walk = (nodes: TreeNode[], parentId: ID | null) => {
      for (const node of nodes) {
        index.set(node.id, { node, parentId });
        walk(node.children, node.id);
      }
    };
    walk(this.tree(), null);
    return index;
  });
  // ==================== Lifecycle ================================================
  constructor() {
    effect(() => {
      const initial = this.initialSelection();
      const index = this.nodeIndex();

      if (!initial || untracked(this.selectedEntity)) return;

      const node = index.get(initial.id)?.node;
      if (!node || node.disabled || !node.selectable) return;

      untracked(() => {
        this.expandedIds.set(new Set(this.getAncestorIds(node.id)));
        this.selectedEntity.set({ id: node.id, type: node.type });
        this.selectionChange.emit({ id: node.id, type: node.type });

        afterNextRender(
          () => this.host.nativeElement.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }),
          { injector: this.injector },
        );
      });
    });
  }
  // ==================== Event Handlers ===========================================
  protected onNodeClick(node: TreeNode): void {
    if (!node.selectable) {
      if (node.children.length > 0) {
        this.toggleExpanded(node.id);
      }
      return;
    }

    this.selectedEntity.set({ id: node.id, type: node.type });
    this.selectionChange.emit({ id: node.id, type: node.type });
  }
  protected toggleExpanded(id: ID): void {
    this.expandedIds.update(set => {
      const next = new Set(set);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }
  // ==================== Methods ==================================================
  private getAncestorIds(id: ID): ID[] {
    const index = this.nodeIndex();
    const result: ID[] = [];
    let parentId = index.get(id)?.parentId ?? null;
    while (parentId !== null) {
      result.push(parentId);
      parentId = index.get(parentId)?.parentId ?? null;
    }
    return result;
  }
  // ==================== ControlValueAccessor =====================================
}
