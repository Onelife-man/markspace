import { ChangeDetectionStrategy, Component, inject, signal, type OnInit } from "@angular/core";
import { GLOBAL_SETTINGS } from "@app/constants/app.constants";
import { StorageService } from "@app/core/services/storage.service";
import { InputComponent } from "@app/shared/components/input/input.component";
import type { GlobalSettings } from "@app/types/settings.types";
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
  protected readonly globalSettings = signal<GlobalSettings>(GLOBAL_SETTINGS);
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  async ngOnInit(): Promise<void> {
    const globalSettings = await this.storageService.getGlobalSettings();
    this.globalSettings.set(globalSettings);
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected changeColumnsCount(event: string) {
    const columnsCount = parseInt(event, 10);
    if (isNaN(columnsCount) || columnsCount < 1) {
      return;
    }
    this.storageService.updateGlobalSettings({ settings: { columnsCount } });
  }
}
