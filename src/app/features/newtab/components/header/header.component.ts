import { BookmarkSearchComponent } from "./components/bookmark-search/bookmark-search.component";
import { PageNavComponent } from "./components/page-nav/page-nav.component";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { LucidePen, LucidePenOff, LucideSettings } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-header",
  imports: [PageNavComponent, BookmarkSearchComponent, ButtonComponent, TranslatePipe],
  templateUrl: "./header.component.html",
  styleUrl: "./header.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      "text-primary-600 dark:bg-primary-800 dark:text-primary-300  rounded-sm bg-white p-2 shadow-sm flex items-start justify-between gap-2",
  },
})
export class HeaderComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { settings: LucideSettings, edit: LucidePen, editOff: LucidePenOff };
  // ==================== State ====================================================
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$, { initialValue: false });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected toggleEditMode() {
    this.bookmarksFacade.toggleEditMode();
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
