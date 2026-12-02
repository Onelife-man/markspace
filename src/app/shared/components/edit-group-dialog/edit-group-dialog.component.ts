import { ButtonComponent } from "../button/button.component";
import { InputComponent } from "../input/input.component";
import { SelectComponent } from "../select/select.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { FormBuilder, ReactiveFormsModule } from "@angular/forms";
import { APP_COLORS } from "@app/constants/app.constants";
import {
  BOOKMARKS_DISPLAY_MODE_OPTIONS,
  BOOKMARKS_DISPLAY_TYPE_OPTIONS,
  BOOKMARKS_ICON_SIZE_OPTIONS,
} from "@app/constants/group.constants";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { GroupPayload } from "@app/types/context-menu.types";
import type {
  ColorOption,
  Group,
  GroupDisplayModeOptions,
  GroupSizeOptions,
  GroupTypeOptions,
} from "@app/types/groups.types";
import type { Color } from "@app/types/settings.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideX } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-edit-group-dialog",
  imports: [TranslatePipe, ButtonComponent, ReactiveFormsModule, InputComponent, SelectComponent],
  templateUrl: "./edit-group-dialog.component.html",
  styleUrl: "./edit-group-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "dialog",
    class:
      "block text-base overflow-hidden bg-primary-50 dark:bg-primary-800 border border-primary-200 dark:border-primary-700 rounded-sm text-primary-600 dark:text-primary-300 shadow-md",
  },
})
export class EditGroupDialogComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  private readonly dialogRef = inject(DialogRef);
  private readonly data: GroupPayload = inject(DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly facade = inject(BookmarksFacadeService);
  private readonly translateService = inject(TranslateService);
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { close: LucideX };
  protected readonly iconSizeOptions: GroupSizeOptions[] = BOOKMARKS_ICON_SIZE_OPTIONS;
  protected readonly displayTypeOptions: GroupTypeOptions[] = BOOKMARKS_DISPLAY_TYPE_OPTIONS.map(option => ({
    ...option,
    label: this.translateService.instant(option.label),
  }));
  protected readonly displayModeOptions: GroupDisplayModeOptions[] = BOOKMARKS_DISPLAY_MODE_OPTIONS.map(option => ({
    ...option,
    label: this.translateService.instant(option.label),
  }));
  protected readonly colorOptions: ColorOption[] = APP_COLORS.map(option => ({
    value: option.value,
    label: this.translateService.instant(option.label),
  }));
  // ==================== State ====================================================
  protected readonly group = toSignal(this.facade.groupById$(this.data.id));
  protected readonly form = this.fb.group({
    title: this.fb.control(this.group()?.title ?? "", { nonNullable: true, validators: [] }),
    iconSize: this.fb.control(this.group()?.bookmarksIconSize, { nonNullable: true }),
    displayType: this.fb.control(this.group()?.bookmarksType, { nonNullable: true }),
    displayMode: this.fb.control(this.group()?.bookmarksDisplayMode, { nonNullable: true }),
    color: this.fb.control(this.group()?.color, { nonNullable: true }),
  });
  // ==================== Computed =================================================
  protected readonly defaultIconSize = computed(() =>
    this.iconSizeOptions.find(option => option.value === this.group()?.bookmarksIconSize),
  );
  protected readonly defaultDisplayType = computed(() =>
    this.displayTypeOptions.find(option => option.value === this.group()?.bookmarksType),
  );
  protected readonly defaultDisplayMode = computed(() =>
    this.displayModeOptions.find(option => option.value === this.group()?.bookmarksDisplayMode),
  );
  protected readonly defaultGroupColor = computed(() =>
    this.colorOptions.find(option => option.value === this.group()?.color),
  );
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected colorOptionClass(color: Color): string {
    return cn("w-4 h-4 rounded-full border border-white", `bg-${color}-500`);
  }
  protected onCancel(): void {
    this.dialogRef.close();
  }

  protected onChangeIconSize(option: GroupSizeOptions): void {
    this.form.patchValue({ iconSize: option.value });
  }

  protected onChangeDisplayType(option: GroupTypeOptions): void {
    this.form.patchValue({ displayType: option.value });
  }

  protected onChangeDisplayMode(option: GroupDisplayModeOptions): void {
    this.form.patchValue({ displayMode: option.value });
  }

  protected onChangeColor(option: ColorOption): void {
    this.form.patchValue({ color: option.value });
  }

  protected onSubmit(): void {
    const group = this.group();
    if (this.form.invalid || !group) {
      this.form.markAllAsTouched();
      return;
    }

    const formRawValue = this.form.getRawValue();
    const { title: rawTitle, iconSize, displayType, displayMode, color } = formRawValue;
    const title = rawTitle.trim() || this.translateService.instant("DIALOG.GROUP.WITHOUT_NAME");

    const update: Partial<Group> = {};

    if (title !== group.title) update.title = title;
    if (iconSize !== group.bookmarksIconSize) update.bookmarksIconSize = iconSize;
    if (displayType !== group.bookmarksType) update.bookmarksType = displayType;
    if (displayMode !== group.bookmarksDisplayMode) update.bookmarksDisplayMode = displayMode;
    if (color !== group.color) update.color = color;

    if (Object.keys(update).length > 0) {
      this.facade.updateGroup({ groupId: this.data.id, update });
    }

    this.dialogRef.close();
  }
}
