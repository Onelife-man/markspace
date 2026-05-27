import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import {
  BOOKMARKS_ICON_SIZE_OPTIONS,
  BOOKMARKS_DISPLAY_TYPE_OPTIONS,
  BOOKMARKS_DISPLAY_MODE_OPTIONS,
} from "@app/constants/group.constants";
import { SettingsFacadeService } from "@app/domains/settings";
import { SelectComponent } from "@app/shared/components";
import type { GroupSettings, GroupSizeOptions, GroupTypeOptions, GroupDisplayModeOptions } from "@app/types/groups";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-groups-settings",
  imports: [TranslatePipe, SelectComponent],
  templateUrl: "./groups-settings.component.html",
  styleUrl: "./groups-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly settingsFacade = inject(SettingsFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly iconSizeOptions = BOOKMARKS_ICON_SIZE_OPTIONS;
  protected readonly displayTypeOptions = BOOKMARKS_DISPLAY_TYPE_OPTIONS;
  protected readonly displayModeOptions = BOOKMARKS_DISPLAY_MODE_OPTIONS;
  // ==================== State ====================================================
  // protected readonly groupSettings = signal<GroupSettings | null>(null);
  protected readonly groupSettings = toSignal(this.settingsFacade.selectGroupsSettings$);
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
  protected changeCollapseGroup(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, collapse: isChecked };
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

  protected changeIsVisibleFolderIcon(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, isVisibleFolderIcon: isChecked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeIsVisibleTotalBookmarks(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, isVisibleTotalBookmarks: isChecked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }

  protected changeIsVisibleTotalBookmarksOnlyIfCollapse(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const settings = this.groupSettings();
    if (!settings) {
      return;
    }
    const newSettings: GroupSettings = { ...settings, isVisibleTotalBookmarksOnlyIfCollapse: isChecked };
    this.settingsFacade.changeGroupSettings({ groupSettings: newSettings });
  }
}
