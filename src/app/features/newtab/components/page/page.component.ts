import { ColumnComponent } from "../column";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import { ContextMenuDirective, SortableDirective } from "@app/shared/directives";
import { setLastPageId } from "@app/utils";
import { of, switchMap } from "rxjs";
import type { Options, SortableEvent } from "sortablejs";

@Component({
  selector: "app-page",
  imports: [ColumnComponent, ContextMenuDirective, SortableDirective],
  templateUrl: "./page.component.html",
  styleUrl: "./page.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "flex-1" },
})
export class PageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly bookmarksFacade = inject(BookmarksFacadeService);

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

  protected readonly columnSortableOptions: Options = {
    group: { name: "columns", pull: false, put: false },
    handle: ".column-drag-handle",
    direction: "horizontal",
  };

  protected onColumnSorted(event: SortableEvent): void {
    const columnId = event.item.dataset["id"];
    const parentId = event.from.closest("[data-page-id]")?.getAttribute("data-page-id");
    const fromIndex = event.oldIndex;
    const toIndex = event.newIndex;

    if (!columnId || !parentId || fromIndex === undefined || toIndex === undefined || fromIndex === toIndex) {
      return;
    }

    this.bookmarksFacade.moveColumn({ columnId, parentId, fromIndex, toIndex });
  }
}
