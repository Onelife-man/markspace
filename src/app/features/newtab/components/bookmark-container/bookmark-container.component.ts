import { BookmarkComponent } from "./components/bookmark/bookmark.component";
import { EditBookmarkComponent } from "./components/edit-bookmark/edit-bookmark.component";
import { RssComponent } from "./components/rss/rss.component";
import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { BookmarksDisplayMode, IconSize } from "@app/types/groups.types";
import { switchMap } from "rxjs";

@Component({
  selector: "app-bookmark-container",
  imports: [RssComponent, BookmarkComponent, EditBookmarkComponent],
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
  public readonly isParentSelected = input<boolean>(false);
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$);
  protected readonly selectedEntitiesMap = this.bookmarksFacade.selectedEntitiesMap;
  // ==================== Computed =================================================
  public readonly bookmark = toSignal(
    toObservable(this.bookmarkId).pipe(switchMap(id => this.bookmarksFacade.bookmarkById$(id))),
  );
  protected readonly isSelected = computed(() => (this.selectedEntitiesMap()?.has(this.bookmarkId()) ? true : false));
  // ==================== Lifecycle ================================================
  constructor() {
    effect(() => {
      const isSelected = this.isSelected();
      const isParentSelected = this.isParentSelected();
      if (isSelected && isParentSelected) {
        this.toggleSelection();
      }
    });
  }
  // ==================== Event Handlers ===========================================
  protected toggleSelection() {
    const bookmark = this.bookmark();
    if (!bookmark) {
      return;
    }
    const { id, parentId } = bookmark;
    this.bookmarksFacade.toggleSelection({ selectedEntity: { id, parentId, type: "bookmark", parentType: "group" } });
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
