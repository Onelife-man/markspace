import { FaviconComponent } from "../favicon";
import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import { ContextMenuDirective } from "@app/shared/directives";
import type { BookmarksDisplayMode, IconSize } from "@app/types/groups";
import { isLocalUrl } from "@app/utils";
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
  private readonly bookmarksFacade = inject(BookmarksFacadeService);

  public readonly bookmark = toSignal(
    toObservable(this.bookmarkId).pipe(switchMap(id => this.bookmarksFacade.bookmarkById$(id))),
  );

  protected readonly isLocal = computed(() => isLocalUrl({ url: this.bookmark()?.url ?? "" }));

  protected async onLocalClick(event: MouseEvent): Promise<void> {
    event.preventDefault();
    const bookmark = this.bookmark();
    if (bookmark) {
      await browser.tabs.create({ url: bookmark.url });
    }
  }
}
