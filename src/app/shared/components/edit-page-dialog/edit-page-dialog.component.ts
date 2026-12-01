import { ButtonComponent } from "../button/button.component";
import { FileUploadComponent } from "../file-upload/file-upload.component";
import { InputComponent } from "../input/input.component";
import { SelectComponent } from "../select/select.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from "@angular/core";
import { takeUntilDestroyed, toSignal } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { PageBackgroundService } from "@app/shared/services/page-background.service";
import type { PagePayload } from "@app/types/context-menu.types";
import type { BackgroundFit } from "@app/types/page-background.types";
import type { Page } from "@app/types/pages.types";
import { LucideX } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-edit-page-dialog",
  imports: [TranslatePipe, ButtonComponent, ReactiveFormsModule, InputComponent, FileUploadComponent, SelectComponent],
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialogRef = inject(DialogRef);
  private readonly data: PagePayload = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  private readonly pageBgService = inject(PageBackgroundService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  protected readonly bgFitOptions: { label: BackgroundFit; value: BackgroundFit }[] = [
    { label: "cover", value: "cover" },
    { label: "contain", value: "contain" },
  ];
  // ==================== State ====================================================
  protected readonly page = toSignal(this.facade.pageById$(this.data.id));
  protected readonly hasBg = signal(false);
  protected readonly form = this.fb.group({
    title: this.fb.control(this.page()?.title, {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(1)],
    }),
    columnsCount: this.fb.control(this.page()?.columnsIds.length ?? 1, {
      nonNullable: true,
      validators: [Validators.min(1)],
    }),
    bgImage: this.fb.control<FileList | null>(null),
    bgFit: this.fb.control<BackgroundFit>("cover"),
    bgBlur: this.fb.control(0, { nonNullable: true, validators: [Validators.min(0), Validators.max(100)] }),
    bgDim: this.fb.control(0.3, { nonNullable: true, validators: [Validators.min(0), Validators.max(1)] }),
  });
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  constructor() {
    void this.initBg();
    this.destroyRef.onDestroy(() => this.pageBgService.discardDraft());
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  private async initBg(): Promise<void> {
    const row = await this.pageBgService.getRow({ pageId: this.data.id });

    if (row) {
      this.form.patchValue({ bgBlur: row.blur, bgDim: row.dim }, { emitEvent: false });
      this.hasBg.set(true);
    }

    this.pageBgService.startDraft({
      pageId: this.data.id,
      settings: {
        fit: row?.fit ?? "cover",
        blur: row?.blur ?? 0,
        dim: row?.dim ?? 0.3,
      },
    });

    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.syncDraft());
  }

  private syncDraft(): void {
    const { bgImage, bgFit, bgBlur, bgDim } = this.form.getRawValue();
    const file = bgImage?.[0] ?? null;
    if (file) this.hasBg.set(true);

    this.pageBgService.patchDraft({
      patch: {
        file,
        fit: bgFit || "cover",
        blur: Math.min(100, Math.max(0, Number(bgBlur) || 0)),
        dim: Math.min(1, Math.max(0, Number(bgDim) || 0)),
      },
    });
  }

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

  protected removeBgImage() {
    this.pageBgService.remove({ pageId: this.data.id });
    this.pageBgService.startDraft({
      pageId: this.data.id,
      settings: { blur: 0, dim: 0.3, fit: "cover" },
    });
    this.hasBg.set(false);
    this.form.patchValue({ bgImage: null, bgBlur: 0, bgDim: 0.3, bgFit: "cover" }, { emitEvent: false });
  }

  protected async onSubmit(): Promise<void> {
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

    await this.pageBgService.commitDraft();

    this.dialogRef.close();
  }
}
