import { ButtonComponent } from "../button/button.component";
import { CheckboxComponent } from "../checkbox/checkbox.component";
import { InputComponent } from "../input/input.component";
import { SelectComponent } from "../select/select.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { DEFAULT_RSS_SETTINGS, rssDisplayTypeOptions, rssImageSizeOptions } from "@app/constants/bookmark.constants";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import type {
  FullBookmarkSettings,
  RssDisplayType,
  RssDisplayTypeOption,
  RssImageSizeOption,
} from "@app/types/bookmarks.types";
import type { AddBookmarkDialogData } from "@app/types/dialog.types";
import { generateTitleFromUrl, getTitleFromUrl, isLocalUrl, normalizeUrl } from "@app/utils";
import { LucideX } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-add-bookmark-dialog",
  imports: [TranslatePipe, ButtonComponent, ReactiveFormsModule, InputComponent, SelectComponent, CheckboxComponent],
  templateUrl: "./add-bookmark-dialog.component.html",
  styleUrl: "./add-bookmark-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class AddBookmarkDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: AddBookmarkDialogData = inject(DIALOG_DATA);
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
  protected readonly defaultDisplayType = this.displayTypeOptions[0];
  protected readonly imageSizeOptions = rssImageSizeOptions;
  // ==================== State ====================================================
  protected readonly form = this.fb.group({
    title: this.fb.control("", { nonNullable: true }),
    url: this.fb.control("", { nonNullable: true, validators: [Validators.required] }),
    isRss: this.fb.control(false, { nonNullable: true }),
    maxItems: this.fb.control(DEFAULT_RSS_SETTINGS.rssMaxItems, {
      nonNullable: true,
      validators: [Validators.min(1)],
    }),
    displayType: this.fb.control<RssDisplayType>("list", { nonNullable: true }),
    showDescription: this.fb.control(false, { nonNullable: true }),
    showImage: this.fb.control(false, { nonNullable: true }),
    showDate: this.fb.control(false, { nonNullable: true }),
    rssImageSize: this.fb.control(DEFAULT_RSS_SETTINGS.rssImageSize, { nonNullable: true }),
  });
  // ==================== Computed =================================================
  protected readonly defaultRssImageSize = computed(() =>
    rssImageSizeOptions.find(option => option.value === DEFAULT_RSS_SETTINGS.rssImageSize),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected onChangeDisplayType(option: RssDisplayTypeOption): void {
    this.form.patchValue({ displayType: option.value });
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
    const url = normalizeUrl({ url: value.url });
    const isLocalFile = isLocalUrl({ url });
    const title = value.title.trim() || (isLocalFile ? generateTitleFromUrl({ url }) : await getTitleFromUrl({ url }));
    const settings: FullBookmarkSettings = {
      isRss: value.isRss,
      rssMaxItems: value.isRss === true ? Number(value.maxItems) : undefined,
      rssDisplayType: value.isRss === true ? value.displayType : undefined,
      rssShowDescription: value.isRss === true ? value.showDescription : undefined,
      rssShowImage: value.isRss === true ? (value.displayType === "grid" ? true : value.showImage) : undefined,
      rssShowDate: value.isRss === true ? value.showDate : undefined,
      rssImageSize: value.isRss === true ? value.rssImageSize : undefined,
    };

    this.facade.addBookmark({
      groupId: this.data.groupId,
      title,
      url,
      settings,
    });
    this.dialogRef.close();
  }
}
