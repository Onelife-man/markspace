import { FaviconComponent } from "../favicon";
import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ContextMenuDirective } from "@app/shared/directives";
import type { BookmarksDisplayMode, IconSize } from "@app/types/groups";
import { switchMap } from "rxjs";

@Component({
  selector: "app-bookmark",
  imports: [FaviconComponent, ContextMenuDirective],
  templateUrl: "./bookmark.component.html",
  styleUrl: "./bookmark.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block",
  },
})
export class BookmarkComponent {
  public readonly bookmarkId = input.required<string>();
  public readonly iconSize = input<IconSize>(16);
  public readonly displayMode = input<BookmarksDisplayMode>("icon-and-title");
  private readonly bookmarksFacade = inject(BookmarksFacade);

  public readonly bookmark = toSignal(
    toObservable(this.bookmarkId).pipe(switchMap(id => this.bookmarksFacade.bookmarkById$(id))),
  );
}
