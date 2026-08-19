import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { PagePayload } from "@app/types/context-menu.types";
import type { Page } from "@app/types/pages.types";
import { LucideX } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-edit-page-dialog",
  imports: [TranslatePipe, ButtonComponent, ReactiveFormsModule, InputComponent],
  templateUrl: "./edit-page-dialog.component.html",
  styleUrl: "./edit-page-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class EditPageDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: PagePayload = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  // ==================== State ====================================================
  protected readonly page = toSignal(this.facade.pageById$(this.data.id));
  protected readonly form = this.fb.group({
    title: this.fb.control(this.page()?.title, {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(1)],
    }),
    columnsCount: this.fb.control(this.page()?.columnsIds.length ?? 1, {
      nonNullable: true,
      validators: [Validators.min(1)],
    }),
  });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected changeColumnsCount(count: string): void {
    const columnsCount = parseInt(count, 10);
    if (isNaN(columnsCount) || columnsCount < 1) {
      return;
    }

    this.form.patchValue({ columnsCount });
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const page = this.page();
    if (!page) {
      this.dialogRef.close();
      return;
    }

    const formRawValue = this.form.getRawValue();
    console.log("formRawValue", formRawValue);
    const { title } = formRawValue;
    const columnsCount = parseInt(`${formRawValue.columnsCount}`, 10);

    const update: Partial<Page> = {};

    if (title !== this.data.title) update.title = title;
    if (columnsCount > 0 && columnsCount > page.columnsIds.length) {
      const count = columnsCount - page.columnsIds.length;
      this.facade.addColumns({ pageId: page.id, count });
    } else if (columnsCount > 0 && columnsCount < page.columnsIds.length) {
      const count = page.columnsIds.length - columnsCount;
      this.facade.removeColumns({ pageId: page.id, count });
    }

    if (Object.keys(update).length > 0) {
      this.facade.updatePage({ pageId: this.data.id, update });
    }

    this.dialogRef.close();
  }
}
