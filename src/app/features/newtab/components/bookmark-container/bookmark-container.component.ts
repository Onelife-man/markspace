import { BookmarkComponent } from "./components/bookmark/bookmark.component";
import { RssComponent } from "./components/rss/rss.component";
import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { BookmarksDisplayMode, IconSize } from "@app/types/groups.types";
import { switchMap } from "rxjs";

@Component({
  selector: "app-bookmark-container",
  imports: [RssComponent, BookmarkComponent],
  templateUrl: "./bookmark-container.component.html",
  styleUrl: "./bookmark-container.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookmarkContainerComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  public readonly bookmarkId = input.required<string>();
  public readonly iconSize = input<IconSize>(16);
  public readonly displayMode = input<BookmarksDisplayMode>("icon-and-title");
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  // ==================== Computed =================================================
  public readonly bookmark = toSignal(
    toObservable(this.bookmarkId).pipe(switchMap(id => this.bookmarksFacade.bookmarkById$(id))),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
