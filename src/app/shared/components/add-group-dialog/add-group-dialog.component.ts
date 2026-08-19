import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { AddGroupDialogData } from "@app/types/dialog.types";
import { LucideX } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-add-group-dialog",
  imports: [TranslatePipe, ButtonComponent, ReactiveFormsModule, InputComponent],
  templateUrl: "./add-group-dialog.component.html",
  styleUrl: "./add-group-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class AddGroupDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: AddGroupDialogData = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  private readonly translateService = inject(TranslateService);
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control("", { nonNullable: true, validators: [] }),
  });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    const title = value.title.trim() || this.translateService.instant("DIALOG.GROUP.WITHOUT_NAME");

    this.facade.addGroup({ title, parentId: this.data.parentId });
    this.dialogRef.close();
  }
}
