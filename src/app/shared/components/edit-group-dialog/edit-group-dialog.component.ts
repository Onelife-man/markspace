import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
import { BookmarksFacade } from "@app/domains/bookmarks";
import type { Group } from "@app/types/groups";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { LucideAngularModule, LucideX } from "lucide-angular";

@Component({
  selector: "app-edit-group-dialog",
  imports: [TranslatePipe, ButtonComponent, LucideAngularModule, ReactiveFormsModule, InputComponent],
  templateUrl: "./edit-group-dialog.component.html",
  styleUrl: "./edit-group-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-sm text-gray-600 dark:text-gray-300 shadow-md",
  },
})
export class EditGroupDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: Group = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacade);
  private readonly translateService = inject(TranslateService);
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control(this.data.title, { nonNullable: true, validators: [] }),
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
    const update: Partial<Group> = {};

    const title = value.title.trim() || this.translateService.instant("DIALOG.GROUP.WITHOUT_NAME");

    if (title !== this.data.title) update.title = title;

    if (Object.keys(update).length > 0) {
      this.facade.updateGroup({ groupId: this.data.id, update });
    }

    this.dialogRef.close();
  }
}
