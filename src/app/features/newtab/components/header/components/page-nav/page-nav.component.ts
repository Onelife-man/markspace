import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { BookmarkDialogService } from "@app/core/services/bookmark-dialog.service";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { ContextMenuDirective } from "@app/shared/directives/context-menu/context-menu.directive";
import { SortableDirective } from "@app/shared/directives/sortable/sortable.directive";
import { LucidePlus } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import type { Options, SortableEvent } from "sortablejs";

@Component({
  selector: "app-page-nav",
  imports: [SortableDirective, ContextMenuDirective, ButtonComponent, TranslatePipe],
  templateUrl: "./page-nav.component.html",
  styleUrl: "./page-nav.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageNavComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  private readonly bookmarkDialogService = inject(BookmarkDialogService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { plus: LucidePlus };
  protected readonly navigationSortableOptions: Options = {
    group: { name: "navigation", pull: false, put: false },
    direction: "horizontal",
    draggable: ".page-item",
  };
  // ==================== State ====================================================
  // ==================== Computed =================================================
  public readonly pages = toSignal(this.bookmarksFacade.pages$, { initialValue: [] });
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$, { initialValue: false });
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  public addPage() {
    this.bookmarkDialogService.openAddPageDialog();
  }
  protected onPageSorted(event: SortableEvent): void {
    const pageId = event.item.dataset["id"];
    const fromIndex = event.oldIndex;
    const toIndex = event.newIndex;

    if (!pageId || fromIndex === undefined || toIndex === undefined || fromIndex === toIndex) {
      return;
    }
    this.bookmarksFacade.movePage({ pageId, fromIndex, toIndex });
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
