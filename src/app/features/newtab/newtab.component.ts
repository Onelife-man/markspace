import { HeaderComponent } from "./components/header/header.component";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { BulkActionsToolbarComponent } from "@app/shared/components/bulk-actions-toolbar/bulk-actions-toolbar.component";
import { LogoComponent } from "@app/shared/components/logo/logo.component";

@Component({
  selector: "app-newtab",
  imports: [RouterOutlet, HeaderComponent, LogoComponent, BulkActionsToolbarComponent],
  templateUrl: "./newtab.component.html",
  styleUrl: "./newtab.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "h-dvh flex flex-col overflow-auto" },
})
export class NewtabComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  constructor() {
    this.bookmarksFacade.initWholeStore();
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
