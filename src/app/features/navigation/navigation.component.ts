import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { BookmarkDialogService } from "@app/core/services/bookmark-dialog.service";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import { ButtonComponent } from "@app/shared/components";
import { ContextMenuDirective, SortableDirective } from "@app/shared/directives";
import { LucidePlus, LucideSettings } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import type { Options, SortableEvent } from "sortablejs";

@Component({
  selector: "app-navigation",
  imports: [TranslatePipe, ButtonComponent, ContextMenuDirective, SortableDirective],
  templateUrl: "./navigation.component.html",
  styleUrl: "./navigation.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "block p-0.5" },
})
export class NavigationComponent {
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  private readonly bookmarkDialogService = inject(BookmarkDialogService);

  protected readonly icons = { plus: LucidePlus, settings: LucideSettings };
  protected readonly navigationSortableOptions: Options = {
    group: { name: "navigation", pull: false, put: false },
    direction: "horizontal",
    draggable: ".page-item",
  };

  public readonly pages = toSignal(this.bookmarksFacade.pages$, { initialValue: [] });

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
}
