import { ColumnComponent } from "../column/column.component";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { ContextMenuDirective } from "@app/shared/directives/context-menu/context-menu.directive";
import { SortableDirective } from "@app/shared/directives/sortable/sortable.directive";
import { setLastPageId } from "@app/utils/page.utils";
import { of, switchMap } from "rxjs";
import type { Options, SortableEvent } from "sortablejs";

@Component({
  selector: "app-page",
  imports: [ColumnComponent, ContextMenuDirective, SortableDirective],
  templateUrl: "./page.component.html",
  styleUrl: "./page.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "flex-1 flex" },
})
export class PageComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly route = inject(ActivatedRoute);
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly columnSortableOptions: Options = {
    group: { name: "columns", pull: false, put: false },
    handle: ".column-drag-handle",
    direction: "horizontal",
  };
  // ==================== State ====================================================
  public readonly page = toSignal(
    this.route.paramMap.pipe(
      switchMap(params => {
        const pageId = params.get("id");
        if (pageId) {
          setLastPageId({ pageId });
          return this.bookmarksFacade.pageById$(pageId);
        }
        return of(undefined);
      }),
    ),
  );
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$, { initialValue: false });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onColumnSorted(event: SortableEvent): void {
    const columnId = event.item.dataset["id"];
    const pageId = event.from.closest("[data-page-id]")?.getAttribute("data-page-id");
    const fromIndex = event.oldIndex;
    const toIndex = event.newIndex;

    if (!columnId || !pageId || fromIndex === undefined || toIndex === undefined || fromIndex === toIndex) {
      return;
    }

    this.bookmarksFacade.moveColumn({ columnId, pageId, fromIndex, toIndex });
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
