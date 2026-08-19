import { BookmarkContainerComponent } from "../../../bookmark-container/bookmark-container.component";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { InputComponent } from "@app/shared/components/input/input.component";
import { LucideSearch } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import { switchMap } from "rxjs";

@Component({
  selector: "app-bookmark-search",
  imports: [InputComponent, TranslatePipe, BookmarkContainerComponent],
  templateUrl: "./bookmark-search.component.html",
  styleUrl: "./bookmark-search.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block relative",
  },
})
export class BookmarkSearchComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { search: LucideSearch };
  // ==================== State ====================================================
  protected readonly isActive = signal(false);
  protected readonly query = signal("");
  // ==================== Computed =================================================
  protected readonly results = toSignal(
    toObservable(this.query).pipe(switchMap(query => this.bookmarksFacade.bookmarksByQuery$({ query }))),
    { initialValue: [] },
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onQueryChange(value: string) {
    this.query.set(value);
  }

  protected openResults() {
    this.isActive.set(true);
  }
  protected closeResults() {
    this.isActive.set(false);
  }
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
