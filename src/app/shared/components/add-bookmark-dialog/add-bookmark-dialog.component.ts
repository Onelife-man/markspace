import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import type { AddBookmarkDialogData } from "@app/types/dialog";
import { generateTitleFromUrl, getTitleFromUrl, isLocalUrl, normalizeUrl } from "@app/utils";
import { LucideX } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-add-bookmark-dialog",
  imports: [TranslatePipe, ButtonComponent, ReactiveFormsModule, InputComponent],
  templateUrl: "./add-bookmark-dialog.component.html",
  styleUrl: "./add-bookmark-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class AddBookmarkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: AddBookmarkDialogData = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control("", { nonNullable: true, validators: [] }),
    url: this.fb.control("", { nonNullable: true, validators: [Validators.required] }),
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
    const url = normalizeUrl({ url: value.url });
    const isLocalFile = isLocalUrl({ url });
    const title = value.title.trim() || (isLocalFile ? generateTitleFromUrl({ url }) : await getTitleFromUrl({ url }));

    this.facade.addBookmark({ groupId: this.data.groupId, title, url });
    this.dialogRef.close();
  }
}
