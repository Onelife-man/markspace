import { ChangeDetectionStrategy, Component, inject, signal, type OnInit } from "@angular/core";
import { DEFAULT_PAGE_SETTINGS } from "@app/constants";
import { StorageService } from "@app/core/services/storage.service";
import { InputComponent } from "@app/shared/components";
import type { PageSettings } from "@app/types/pages";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-pages-settings",
  imports: [TranslatePipe, InputComponent],
  templateUrl: "./pages-settings.component.html",
  styleUrl: "./pages-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PagesSettingsComponent implements OnInit {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly storageService = inject(StorageService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly pageSettings = signal<PageSettings>(DEFAULT_PAGE_SETTINGS);
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  async ngOnInit(): Promise<void> {
    const pageSettings = await this.storageService.getDefaultPageSettings();
    this.pageSettings.set(pageSettings);
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected changeColumnsCount(event: string) {
    const columnsCount = parseInt(event, 10);
    if (isNaN(columnsCount) || columnsCount < 1) {
      return;
    }
    const newSettings: PageSettings = { ...this.pageSettings(), columnsCount };
    this.pageSettings.set(newSettings);
    this.storageService.updateGlobalSettings({ settings: { pages: newSettings } });
  }
}
