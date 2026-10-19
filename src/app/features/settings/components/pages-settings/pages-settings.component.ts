import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings/data-access/settings-facade.service";
import { InputComponent } from "@app/shared/components/input/input.component";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-pages-settings",
  imports: [TranslatePipe, InputComponent],
  templateUrl: "./pages-settings.component.html",
  styleUrl: "./pages-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PagesSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly facade = inject(SettingsFacadeService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly columnsCount = toSignal(this.facade.selectColumnsCount$);
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected changeColumnsCount(event: string) {
    const columnsCount = parseInt(event, 10);
    if (isNaN(columnsCount) || columnsCount < 1) {
      return;
    }
    this.facade.changeColumnsCount({ columnsCount });
  }
}
