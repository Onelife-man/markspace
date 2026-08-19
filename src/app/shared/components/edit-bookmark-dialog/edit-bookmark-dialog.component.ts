import { ButtonComponent } from "../button/button.component";
import { CheckboxComponent } from "../checkbox/checkbox.component";
import { InputComponent } from "../input/input.component";
import { SelectComponent } from "../select/select.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { DEFAULT_RSS_SETTINGS, rssDisplayTypeOptions, rssImageSizeOptions } from "@app/constants/bookmark.constants";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { Bookmark, RssDisplayTypeOption, RssImageSizeOption } from "@app/types/bookmarks.types";
import { generateTitleFromUrl, getTitleFromUrl, isLocalUrl, normalizeUrl } from "@app/utils/bookmarks.utils";
import { LucideX } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-edit-bookmark-dialog",
  imports: [ReactiveFormsModule, TranslatePipe, ButtonComponent, InputComponent, SelectComponent, CheckboxComponent],
  templateUrl: "./edit-bookmark-dialog.component.html",
  styleUrl: "./edit-bookmark-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class EditBookmarkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: Bookmark = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  protected readonly displayTypeOptions = rssDisplayTypeOptions.map(option => ({
    label: this.translateService.instant(`DIALOG.COMMON.LABEL.${option.label}`),
    value: option.value,
  }));
  protected readonly imageSizeOptions = rssImageSizeOptions;
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control(this.data.title, { nonNullable: true }),
    url: this.fb.control(this.data.url, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    isRss: this.fb.control(this.data.isRss, { nonNullable: true }),
    maxItems: this.fb.control(this.data.rssMaxItems ?? DEFAULT_RSS_SETTINGS.rssMaxItems, {
      nonNullable: true,
      validators: [Validators.min(1)],
    }),
    displayType: this.fb.control(this.data.rssDisplayType ?? DEFAULT_RSS_SETTINGS.rssDisplayType, {
      nonNullable: true,
    }),
    showDescription: this.fb.control(this.data.rssShowDescription ?? DEFAULT_RSS_SETTINGS.rssShowDescription, {
      nonNullable: true,
    }),
    showImage: this.fb.control(this.data.rssShowImage ?? DEFAULT_RSS_SETTINGS.rssShowImage, { nonNullable: true }),
    showDate: this.fb.control(this.data.rssShowDate ?? DEFAULT_RSS_SETTINGS.rssShowDate, { nonNullable: true }),
    rssImageSize: this.fb.control(this.data.rssImageSize ?? DEFAULT_RSS_SETTINGS.rssImageSize, {
      nonNullable: true,
    }),
  });
  // ==================== Computed =================================================
  protected readonly defaultDisplayType = computed(() =>
    this.displayTypeOptions.find(option => option.value === this.data.rssDisplayType),
  );
  protected readonly defaultRssImageSize = computed(() =>
    rssImageSizeOptions.find(option => option.value === (this.data.rssImageSize ?? DEFAULT_RSS_SETTINGS.rssImageSize)),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onChangeDisplayType(option: RssDisplayTypeOption): void {
    this.form.patchValue({
      displayType: option.value,
    });
  }
  protected onChangeRssImageSize(option: RssImageSizeOption): void {
    this.form.patchValue({ rssImageSize: option.value });
  }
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
    const isRss = value.isRss;

    if (title !== this.data.title) update.title = title;
    if (url !== this.data.url) update.url = url;

    if (isRss) {
      update.isRss = true;
      update.rssMaxItems = Number(value.maxItems);
      update.rssDisplayType = value.displayType;
      update.rssShowDescription = value.showDescription;
      update.rssShowImage = value.displayType === "grid" ? true : value.showImage;
      update.rssShowDate = value.showDate;
      update.rssImageSize = value.rssImageSize;
      update.rssCollapsed = false;
    } else {
      update.isRss = false;
      update.rssMaxItems = undefined;
      update.rssDisplayType = undefined;
      update.rssShowDescription = undefined;
      update.rssShowImage = undefined;
      update.rssShowDate = undefined;
      update.rssImageSize = undefined;
      update.rssCollapsed = undefined;
    }

    if (Object.keys(update).length > 0) {
      this.facade.updateBookmark({ bookmarkId: this.data.id, update });
    }

    this.dialogRef.close();
  }
}
