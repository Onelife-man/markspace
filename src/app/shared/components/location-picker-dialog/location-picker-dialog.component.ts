import { ButtonComponent } from "../button/button.component";
import { LocationPickerComponent } from "../location-picker/location-picker.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { BookmarksApiService } from "@app/domains/bookmarks/data-access/bookmarks-api.service";
import type { ColumnNode } from "@app/types/columns.types";
import type { LocationPickerDialogData } from "@app/types/dialog.types";
import type { GroupNode } from "@app/types/groups.types";
import type { LocationPickerSelection } from "@app/types/location-picker.types";
import type { PageNode } from "@app/types/pages.types";
import { flattenBookmarks } from "@app/utils/bookmark-transformer.util";
import { LucideX } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import { from } from "rxjs";

@Component({
  selector: "app-location-picker-dialog",
  imports: [TranslatePipe, ButtonComponent, LocationPickerComponent],
  templateUrl: "./location-picker-dialog.component.html",
  styleUrl: "./location-picker-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class LocationPickerDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  protected readonly data: LocationPickerDialogData = inject(DIALOG_DATA);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly loading = signal(true);
  protected readonly pages = signal<PageNode[]>([]);
  protected readonly columns = signal<ColumnNode[]>([]);
  protected readonly groups = signal<GroupNode[]>([]);
  protected readonly result = signal<LocationPickerSelection | null>(null);
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  constructor() {
    from(this.getBookmarks())
      .pipe(takeUntilDestroyed())
      .subscribe(bookmarks => {
        this.pages.set(bookmarks.pagesNode);
        this.columns.set(bookmarks.columnsNode);
        this.groups.set(bookmarks.groupsNode);
        this.loading.set(false);
      });
  }
  // ==================== Event Handlers ===========================================
  protected onCancel(): void {
    this.dialogRef.close();
  }
  protected onSubmit(): void {
    const result = this.result();
    this.dialogRef.close(result);
  }
  // ==================== Methods ==================================================

  private async getBookmarks() {
    const rootTree = await this.bookmarksApiService.getAppRootTree();
    return flattenBookmarks({ rootTree });
  }
  // ==================== ControlValueAccessor =====================================
}
