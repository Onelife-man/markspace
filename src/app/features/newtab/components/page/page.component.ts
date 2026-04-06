import { ColumnComponent } from "../column";
import { CdkDropListGroup, CdkDrag, CdkDropList, type CdkDragDrop } from "@angular/cdk/drag-drop";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ContextMenuDirective } from "@app/shared/directives";
import type { ColumnDragData } from "@app/types/drag-drop";
import { setLastPageId } from "@app/utils";
import { of, switchMap } from "rxjs";

@Component({
  selector: "app-page",
  imports: [ColumnComponent, ContextMenuDirective, CdkDropListGroup, CdkDrag, CdkDropList],
  templateUrl: "./page.component.html",
  styleUrl: "./page.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "flex-1" },
})
export class PageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly bookmarksFacade = inject(BookmarksFacade);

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

  protected readonly columnEnterPredicate = (drag: CdkDrag<ColumnDragData>): boolean => drag.data.type === "column";

  protected onColumnDropped(event: CdkDragDrop<string[]>): void {
    if (event.previousIndex === event.currentIndex) {
      return;
    }
    const { id, pageId } = event.item.data as ColumnDragData;
    this.bookmarksFacade.moveColumn({
      columnId: id,
      parentId: pageId,
      fromIndex: event.previousIndex,
      toIndex: event.currentIndex,
    });
  }
}
