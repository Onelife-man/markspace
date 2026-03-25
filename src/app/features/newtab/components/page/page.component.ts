import { ColumnComponent } from "../column";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { ActivatedRoute } from "@angular/router";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ContextMenuDirective } from "@app/shared/directives";
import { setLastPageId } from "@app/utils";
import { of, switchMap } from "rxjs";

@Component({
  selector: "app-page",
  imports: [ColumnComponent, ContextMenuDirective],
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
}
