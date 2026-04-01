import { ChangeDetectionStrategy, Component, computed, inject, signal, type OnInit } from "@angular/core";
import {
  BOOKMARKS_ICON_SIZE_OPTIONS,
  DEFAULT_GROUP_SETTINGS,
  BOOKMARKS_DISPLAY_TYPE_OPTIONS,
  BOOKMARKS_DISPLAY_MODE_OPTIONS,
} from "@app/constants";
import { StorageService } from "@app/core/services/storage.service";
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
export class GroupsSettingsComponent implements OnInit {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly storageService = inject(StorageService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly iconSizeOptions = BOOKMARKS_ICON_SIZE_OPTIONS;
  protected readonly displayTypeOptions = BOOKMARKS_DISPLAY_TYPE_OPTIONS;
  protected readonly displayModeOptions = BOOKMARKS_DISPLAY_MODE_OPTIONS;
  // ==================== State ====================================================
  protected readonly groupSettings = signal<GroupSettings>(DEFAULT_GROUP_SETTINGS);
  // ==================== Computed =================================================
  protected defaultIconSize = computed(() => {
    const currentSize = this.groupSettings().bookmarksIconSize;
    return this.iconSizeOptions.find(option => option.value === currentSize);
  });

  protected defaultDisplayType = computed(() => {
    const currentType = this.groupSettings().bookmarksType;
    return this.displayTypeOptions.find(option => option.value === currentType);
  });

  protected defaultDisplayMode = computed(() => {
    const currentDisplayMode = this.groupSettings().bookmarksDisplayMode;
    return this.displayModeOptions.find(option => option.value === currentDisplayMode);
  });
  // ==================== Lifecycle ================================================

  public async ngOnInit() {
    const settings = await this.storageService.getDefaultGroupSettings();
    this.groupSettings.set(settings);
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================

  protected changeCollapseGroupe(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const newSettings: GroupSettings = { ...this.groupSettings(), collapse: isChecked };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }

  protected changeBookmarksIconSize(option: GroupSizeOptions) {
    const size = option.value;
    const newSettings: GroupSettings = { ...this.groupSettings(), bookmarksIconSize: size };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }

  protected changeBookmarksType(option: GroupTypeOptions) {
    const type = option.value;
    const newSettings: GroupSettings = { ...this.groupSettings(), bookmarksType: type };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }

  protected changeBookmarksDisplayMode(option: GroupDisplayModeOptions) {
    const displayMode = option.value;
    const newSettings: GroupSettings = { ...this.groupSettings(), bookmarksDisplayMode: displayMode };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }

  protected changeIsVisibleFolderIcon(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const newSettings: GroupSettings = { ...this.groupSettings(), isVisibleFolderIcon: isChecked };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }

  protected changeIsVisibleTotalBookmarks(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const newSettings: GroupSettings = { ...this.groupSettings(), isVisibleTotalBookmarks: isChecked };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }

  protected changeIsVisibleTotalBookmarksOnlyIfCollapse(event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
    const newSettings: GroupSettings = { ...this.groupSettings(), isVisibleTotalBookmarksOnlyIfCollapse: isChecked };
    this.groupSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { groups: newSettings } });
  }
}
