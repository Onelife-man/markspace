import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacade } from "@app/domains/bookmarks";
import type { BookmarkPayload } from "@app/types/context-menu";
import { generateTitleFromUrl } from "@app/utils";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucideX } from "lucide-angular";

@Component({
  selector: "app-edit-bookmark-dialog",
  imports: [LucideAngularModule, ReactiveFormsModule, TranslatePipe, ButtonComponent, InputComponent],
  templateUrl: "./edit-bookmark-dialog.component.html",
  styleUrl: "./edit-bookmark-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm text-gray-600 dark:text-gray-300 shadow-md",
  },
})
export class EditBookmarkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: BookmarkPayload = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacade);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control(this.data.title, { nonNullable: true, validators: [] }),
    url: this.fb.control(this.data.url, { nonNullable: true, validators: [Validators.required] }),
  });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected onCancel(): void {
    this.dialogRef.close();
  }
  protected onSubmit(): void {
    const { title, url } = this.form.value;
    if (this.form.invalid || !url) {
      this.form.markAllAsTouched();
      return;
    }
    this.facade.updateBookmark({
      bookmarkId: this.data.id,
      update: { title: title || generateTitleFromUrl({ url }), url },
    });
    this.dialogRef.close();
  }
}
