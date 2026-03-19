import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { generateTitleFromUrl } from "@app/utils";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucideX } from "lucide-angular";

@Component({
  selector: "app-add-bookmark-dialog",
  imports: [TranslatePipe, ButtonComponent, LucideAngularModule, ReactiveFormsModule, InputComponent],
  templateUrl: "./add-bookmark-dialog.component.html",
  styleUrl: "./add-bookmark-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm text-gray-600 dark:text-gray-300 shadow-md",
  },
})
export class AddBookmarkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: { parentId: string } = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacade);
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
  protected onSubmit(): void {
    const { title, url } = this.form.value;
    if (this.form.invalid || !url) {
      this.form.markAllAsTouched();
      return;
    }
    this.facade.createBookmark({ parentId: this.data.parentId, title: title || generateTitleFromUrl({ url }), url });
    this.dialogRef.close();
  }
}
