import { ButtonComponent } from "../button/button.component";
import { TextareaComponent } from "../textarea/textarea.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { AddBookmarksBulkDialogData } from "@app/types/dialog.types";
import { normalizeUrl } from "@app/utils/bookmarks.utils";
import { LucideX } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-add-bookmarks-bulk-dialog",
  imports: [ReactiveFormsModule, ButtonComponent, TextareaComponent, TranslatePipe],
  templateUrl: "./add-bookmarks-bulk-dialog.component.html",
  styleUrl: "./add-bookmarks-bulk-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class AddBookmarksBulkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: AddBookmarksBulkDialogData = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected form = this.fb.group({
    urls: this.fb.control("", { nonNullable: true, validators: [Validators.required] }),
  });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const urls = value.urls
      .trim()
      .split("\n")
      .map(url => normalizeUrl({ url }));
    this.facade.addBookmarks({ urls, groupId: this.data.groupId });
    this.dialogRef.close();
  }
  protected onCancel(): void {
    this.dialogRef.close();
  }

  // ==================== ControlValueAccessor =====================================
}
