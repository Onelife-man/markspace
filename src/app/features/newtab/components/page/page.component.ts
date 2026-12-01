import { ColumnComponent } from "../column/column.component";
import { ChangeDetectionStrategy, Component, computed, inject, resource } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { ContextMenuDirective } from "@app/shared/directives/context-menu/context-menu.directive";
import { SortableDirective } from "@app/shared/directives/sortable/sortable.directive";
import { PageBackgroundService } from "@app/shared/services/page-background.service";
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
  private readonly pageBgService = inject(PageBackgroundService);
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
  protected readonly params = toSignal(this.route.paramMap);
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$, { initialValue: false });
  // ==================== Computed =================================================
  private readonly pageId = computed(() => this.params()?.get("id"));

  protected readonly page = toSignal(
    toObservable(this.pageId).pipe(
      switchMap(pageId => {
        if (!pageId) {
          return of(undefined);
        }
        setLastPageId({ pageId });
        return this.bookmarksFacade.pageById$(pageId);
      }),
    ),
    { initialValue: undefined },
  );

  public readonly bg = resource({
    params: () => {
      const id = this.pageId();
      return id ? { id, v: this.pageBgService.version() } : undefined;
    },
    loader: ({ params }) => this.pageBgService.load({ pageId: params.id }),
  });

  protected readonly bgView = computed(() => {
    const stored = this.bg.value() ?? null;
    const draft = this.pageBgService.draft();

    if (draft && draft.pageId === this.pageId()) {
      const url = draft.url ?? stored?.url;
      return url ? { url, ...draft.settings } : null;
    }
    return stored;
  });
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
