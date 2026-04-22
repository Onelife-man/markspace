import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import type { Bookmark } from "@app/types/bookmarks";
import type { BookmarkPayload } from "@app/types/context-menu";
import { generateTitleFromUrl, getTitleFromUrl, isLocalUrl, normalizeUrl } from "@app/utils";
import { LucideX } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-edit-bookmark-dialog",
  imports: [ReactiveFormsModule, TranslatePipe, ButtonComponent, InputComponent],
  templateUrl: "./edit-bookmark-dialog.component.html",
  styleUrl: "./edit-bookmark-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class EditBookmarkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: BookmarkPayload = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control(this.data.title, { nonNullable: true, validators: [] }),
    url: this.fb.control(this.data.url, {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected onCancel(): void {
    this.dialogRef.close();
  }
  protected async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const update: Partial<Bookmark> = {};

    const url = normalizeUrl({ url: value.url });
    const isLocalFile = isLocalUrl({ url });
    const title = value.title.trim() || (isLocalFile ? generateTitleFromUrl({ url }) : await getTitleFromUrl({ url }));

    if (title !== this.data.title) update.title = title;
    if (url !== this.data.url) update.url = url;

    if (Object.keys(update).length > 0) {
      this.facade.updateBookmark({ bookmarkId: this.data.id, update });
    }

    this.dialogRef.close();
  }
}
