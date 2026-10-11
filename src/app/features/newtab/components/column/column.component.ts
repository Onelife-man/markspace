import { GroupComponent } from "../group/group.component";
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { ContextMenuDirective } from "@app/shared/directives/context-menu/context-menu.directive";
import { SortableDirective } from "@app/shared/directives/sortable/sortable.directive";
import type { EntityType } from "@app/types/common.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucidePlus, LucideGripVertical } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import { switchMap } from "rxjs";
import type { Options, SortableEvent } from "sortablejs";

@Component({
  selector: "app-column",
  imports: [
    GroupComponent,
    ButtonComponent,
    TranslatePipe,
    ContextMenuDirective,
    LucideGripVertical,
    SortableDirective,
  ],
  templateUrl: "./column.component.html",
  styleUrl: "./column.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "bg-inherit",
  },
})
export class ColumnComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  public readonly columnId = input.required<string>();
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected icons = { plus: LucidePlus };
  protected readonly groupsSortableOptions: Options = {
    group: {
      name: "tree-nodes",
      pull: true,
      put: (to, from, dragEl) => dragEl.dataset["type"] === "group",
    },
  };
  // ==================== State ====================================================
  public readonly column = toSignal(
    toObservable(this.columnId).pipe(switchMap(id => this.bookmarksFacade.columnById$(id))),
  );
  protected readonly isFocused = signal(false);
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$, { initialValue: false });
  // ==================== Computed =================================================
  protected readonly addButtonWrapperClasses = computed(() =>
    cn(
      "h-30 py-2 opacity-0 transition-opacity",
      this.isFocused() === true ? "opacity-100" : "hover:opacity-100",
      this.isEditMode() && "invisible",
    ),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected onGroupSorted(event: SortableEvent): void {
    const groupId = event.item.dataset["id"];
    const fromIndex = event.oldIndex;
    const toIndex = event.newIndex;
    const oldParentId = event.from.closest("[data-id]")?.getAttribute("data-id");
    const newParentId = event.to.closest("[data-id]")?.getAttribute("data-id");
    const oldParentType = event.from.closest("[data-type]")?.getAttribute("data-type") as EntityType | undefined;
    const newParentType = event.to.closest("[data-type]")?.getAttribute("data-type") as EntityType | undefined;

    if (
      !groupId ||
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
    this.bookmarksFacade.moveGroup({
      groupId,
      oldParentId,
      newParentId,
      fromIndex,
      toIndex,
      oldParentType,
      newParentType,
    });
  }

  // ==================== ControlValueAccessor =====================================
}
