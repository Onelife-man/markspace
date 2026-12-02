import { BookmarkContainerComponent } from "../bookmark-container/bookmark-container.component";
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { bookmarkSizeClasses } from "@app/constants/group.constants";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { CheckboxComponent } from "@app/shared/components/checkbox/checkbox.component";
import { ContextMenuDirective } from "@app/shared/directives/context-menu/context-menu.directive";
import { SortableDirective } from "@app/shared/directives/sortable/sortable.directive";
import type { EntityType } from "@app/types/common.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideChevronDown, LucideEllipsisVertical, LucideFolderClosed } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import { switchMap } from "rxjs";
import type { Options, SortableEvent } from "sortablejs";

@Component({
  selector: "app-group",
  imports: [
    NgTemplateOutlet,
    BookmarkContainerComponent,
    TranslatePipe,
    ContextMenuDirective,
    LucideChevronDown,
    LucideFolderClosed,
    LucideEllipsisVertical,
    SortableDirective,
    CheckboxComponent,
  ],
  templateUrl: "./group.component.html",
  styleUrl: "./group.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block col-span-full w-full",
  },
})
export class GroupComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  public readonly groupId = input.required<string>();
  public readonly isSubGroup = input<boolean>();
  public readonly isParentSelected = input<boolean>(false);
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly childrenSortableOptions: Options = {
    group: {
      name: "tree-nodes",
      pull: true,
      put: (to, from, dragEl) => dragEl.dataset["type"] === "bookmark" || dragEl.dataset["type"] === "group",
    },
  };
  // ==================== State ====================================================
  protected readonly isChildrenLoaded = signal(false);
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$, { initialValue: false });
  protected readonly selectedEntitiesMap = this.bookmarksFacade.selectedEntitiesMap;
  // ==================== Computed =================================================
  protected readonly group = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupById$(id))),
  );
  protected readonly childrenCount = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupChildrenCount(id))),
  );
  protected readonly isVisibleTotalBookmarks = computed(() => {
    const group = this.group();
    if (!group) {
      return false;
    }
    const { collapse, isVisibleTotalBookmarks, isVisibleTotalBookmarksOnlyIfCollapse } = group;
    if (isVisibleTotalBookmarks && (!isVisibleTotalBookmarksOnlyIfCollapse || collapse)) {
      return true;
    }
    return false;
  });
  protected readonly isSelected = computed(() => (this.selectedEntitiesMap()?.has(this.groupId()) ? true : false));
  protected readonly groupStyle = computed(() => {
    const color = this.group()?.color;
    if (!color) return;
    return {
      "--primary-color-50": `var(--color-${color}-50)`,
      "--color-primary-100": `var(--color-${color}-100)`,
      "--color-primary-200": `var(--color-${color}-200)`,
      "--color-primary-300": `var(--color-${color}-300)`,
      "--color-primary-400": `var(--color-${color}-400)`,
      "--color-primary-500": `var(--color-${color}-500)`,
      "--color-primary-600": `var(--color-${color}-600)`,
      "--color-primary-700": `var(--color-${color}-700)`,
      "--color-primary-800": `var(--color-${color}-800)`,
      "--color-primary-900": `var(--color-${color}-900)`,
      "--color-primary-950": `var(--color-${color}-950)`,
    };
  });
  protected readonly groupClasses = computed(() =>
    cn("overflow-hidden rounded-sm bg-white text-primary-600 dark:bg-primary-800 dark:text-primary-300", {
      "shadow-sm": !this.isSubGroup(),
    }),
  );
  protected readonly groupContentClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }
    return cn(
      "grid transition-[grid-template-rows] duration-200 ease-in-out",
      {
        "grid-rows-[0fr]": group.collapse,
        "grid-rows-[1fr]": !group.collapse,
        "pr-1 pb-1": !this.isSubGroup() && this.isChildrenLoaded() && !group.collapse,
      },
      group.bookmarksType === "list" ? "pl-2" : "pl-1",
    );
  });
  protected readonly editGroupContentClasses = computed(() =>
    cn("grid transition-[grid-template-rows] grid-rows-[1fr]", !this.isSubGroup() && "pr-1 pb-1", "pl-2"),
  );
  protected readonly groupContentInnerClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }
    return cn(
      "overflow-hidden",
      group.bookmarksType === "grid" ? bookmarkSizeClasses[group.bookmarksIconSize] : "",
      {
        "flex flex-wrap gap-1": group.bookmarksType === "cloud",
      },
      "min-h-0",
    );
  });
  // ==================== Lifecycle ================================================
  constructor() {
    effect(() => {
      const group = this.group();
      if (group && !group.collapse && !this.isChildrenLoaded()) {
        this.isChildrenLoaded.set(true);
      }
    });

    effect(() => {
      const isParentSelected = this.isParentSelected();
      const isSelected = this.isSelected();

      if (isParentSelected && isSelected) {
        this.toggleSelection();
      }
    });
  }
  // ==================== Event Handlers ===========================================
  protected collapseGroup() {
    const group = this.group();
    if (!group) {
      return;
    }
    const newCollapseValue = !group.collapse;
    if (!newCollapseValue && !this.isChildrenLoaded()) {
      this.isChildrenLoaded.set(true);
    }
    this.bookmarksFacade.updateGroup({ groupId: group.id, update: { collapse: newCollapseValue } });
  }

  protected onChildSorted(event: SortableEvent): void {
    const itemType = event.item.dataset["type"];
    const itemId = event.item.dataset[`id`];
    const fromIndex = event.oldIndex;
    const toIndex = event.newIndex;
    const oldParentId = event.from.closest("[data-id]")?.getAttribute("data-id");
    const newParentId = event.to.closest("[data-id]")?.getAttribute("data-id");
    const oldParentType = event.from.closest("[data-type]")?.getAttribute("data-type") as EntityType | undefined;
    const newParentType = event.to.closest("[data-type]")?.getAttribute("data-type") as EntityType | undefined;

    if (
      !itemId ||
      !itemType ||
      !oldParentId ||
      !newParentId ||
      fromIndex === undefined ||
      toIndex === undefined ||
      (fromIndex === toIndex && oldParentId === newParentId) ||
      !oldParentType ||
      !newParentType
    ) {
      return;
    }

    if (itemType === "bookmark") {
      this.bookmarksFacade.moveBookmark({
        bookmarkId: itemId,
        oldGroupId: oldParentId,
        newGroupId: newParentId,
        fromIndex,
        toIndex,
      });
    } else if (itemType === "group") {
      this.bookmarksFacade.moveGroup({
        groupId: itemId,
        oldParentId,
        newParentId,
        fromIndex,
        toIndex,
        oldParentType,
        newParentType,
      });
    }
  }

  protected toggleSelection() {
    const group = this.group();
    if (!group) {
      return;
    }
    const { id, parentId } = group;
    this.bookmarksFacade.toggleSelection({
      selectedEntity: { id, parentId, type: "group", parentType: this.isSubGroup() ? "group" : "column" },
    });
  }

  // ==================== Methods ==================================================

  // ==================== ControlValueAccessor =====================================
}
