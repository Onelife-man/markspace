import { FaviconComponent } from "../favicon";
import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";
import { ContextMenuDirective } from "@app/shared/directives";
import type { Bookmark } from "@app/types/bookmarks.types";
import type { BookmarksDisplayMode, IconSize } from "@app/types/groups.types";
import { isLocalUrl } from "@app/utils";

@Component({
  selector: "app-bookmark",
  imports: [FaviconComponent, ContextMenuDirective],
  templateUrl: "./bookmark.component.html",
  styleUrl: "./bookmark.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BookmarkComponent {
  public readonly bookmark = input.required<Bookmark>();
  public readonly iconSize = input<IconSize>(16);
  public readonly displayMode = input<BookmarksDisplayMode>("icon-and-title");

  protected readonly isLocal = computed(() => isLocalUrl({ url: this.bookmark()?.url ?? "" }));

  protected async onLocalClick(event: MouseEvent): Promise<void> {
    event.preventDefault();
    const bookmark = this.bookmark();
    if (bookmark) {
      await browser.tabs.create({ url: bookmark.url });
    }
  }
}
