import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import {
  BOOKMARKS_ICON_SIZE_OPTIONS,
  BOOKMARKS_DISPLAY_TYPE_OPTIONS,
  BOOKMARKS_DISPLAY_MODE_OPTIONS,
} from "@app/constants/group.constants";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import { CheckboxComponent } from "@app/shared/components/checkbox/checkbox.component";
import { SelectComponent } from "@app/shared/components/select/select.component";
import type {
  GroupSettings,
  GroupSizeOptions,
  GroupTypeOptions,
  GroupDisplayModeOptions,
} from "@app/types/groups.types";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";

@Component({
  selector: "app-groups-settings",
  imports: [TranslatePipe, SelectComponent, CheckboxComponent],
  templateUrl: "./groups-settings.component.html",
  styleUrl: "./groups-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly settingsFacade = inject(SettingsFacadeService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly iconSizeOptions = BOOKMARKS_ICON_SIZE_OPTIONS;
  // ==================== State ====================================================
  // protected readonly groupSettings = signal<GroupSettings | null>(null);
  protected readonly groupSettings = toSignal(this.settingsFacade.selectGroupsSettings$);
  protected readonly displayTypeOptions = this.getDisplayTypeOptions();
  protected readonly displayModeOptions = this.getDisplayModeOptions();

  // ==================== Computed =================================================
  protected defaultIconSize = computed(() => {
    const currentSize = this.groupSettings()?.bookmarksIconSize;
    return this.iconSizeOptions.find(option => option.value === currentSize);
  });

  protected defaultDisplayType = computed(() => {
    const currentType = this.groupSettings()?.bookmarksType;
    return this.displayTypeOptions.find(option => option.value === currentType);
  });

  protected defaultDisplayMode = computed(() => {
    const currentDisplayMode = this.groupSettings()?.bookmarksDisplayMode;
    return this.displayModeOptions.find(option => option.value === currentDisplayMode);
  });
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  private getDisplayTypeOptions() {
    return BOOKMARKS_DISPLAY_TYPE_OPTIONS.map(opt => ({ ...opt, label: this.translateService.instant(opt.label) }));
  }
  private getDisplayModeOptions() {
    return BOOKMARKS_DISPLAY_MODE_OPTIONS.map(opt => ({ ...opt, label: this.translateService.instant(opt.label) }));
  }
  protected changeCollapseGroup(payload: { value: null; checked: boolean }) {
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, collapse: payload.checked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeBookmarksIconSize(option: GroupSizeOptions) {
    const size = option.value;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, bookmarksIconSize: size };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeBookmarksType(option: GroupTypeOptions) {
    const type = option.value;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, bookmarksType: type };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeBookmarksDisplayMode(option: GroupDisplayModeOptions) {
    const displayMode = option.value;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, bookmarksDisplayMode: displayMode };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeIsVisibleFolderIcon(payload: { value: null; checked: boolean }) {
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, isVisibleFolderIcon: payload.checked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeIsVisibleTotalBookmarks(payload: { value: null; checked: boolean }) {
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, isVisibleTotalBookmarks: payload.checked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeIsVisibleTotalBookmarksOnlyIfCollapse(payload: { value: null; checked: boolean }) {
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, isVisibleTotalBookmarksOnlyIfCollapse: payload.checked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }
}
