import { ButtonComponent } from "../button/button.component";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { BookmarkDialogService } from "@app/core/services/bookmark-dialog.service";
import { ConfirmationService } from "@app/core/services/confirmation.service";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { EntityType } from "@app/types/common.types";
import { LucideCopy, LucideScissors, LucideTrash2, LucideX } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { firstValueFrom } from "rxjs";

@Component({
  selector: "app-bulk-actions-toolbar",
  imports: [ButtonComponent, TranslatePipe],
  templateUrl: "./bulk-actions-toolbar.component.html",
  styleUrl: "./bulk-actions-toolbar.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BulkActionsToolbarComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  private readonly bookmarkDialogService = inject(BookmarkDialogService);
  // private readonly toastService = inject(ToastService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly translateService = inject(TranslateService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = {
    clear: LucideX,
    copy: LucideCopy,
    cut: LucideScissors,
    delete: LucideTrash2,
  };
  // ==================== State ====================================================
  protected readonly isLoading = toSignal(this.bookmarksFacade.groupsDomainLoading$);
  protected readonly isEditMode = toSignal(this.bookmarksFacade.editMode$);
  protected readonly countSelectedEntities = toSignal(this.bookmarksFacade.countSelectedEntities$);
  private readonly selectedEntities = this.bookmarksFacade.selectedEntities;
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected async clearSelection() {
    this.bookmarksFacade.clearSelection();
  }
  protected async copy() {
    const allowedTargetTypes: EntityType[] = this.hasBookmarks() ? ["group"] : ["group", "column"];
    const selectedEntitiesIdsMap = new Set(this.selectedEntities().map(entity => entity.id));

    const target = await firstValueFrom(
      this.bookmarkDialogService.openLocationPickerDialog({ allowedTargetTypes, selectedEntitiesIdsMap }),
    );

    if (target) {
      this.bookmarksFacade.bulkCopy({ target });
    }
  }
  protected async cut() {
    const allowedTargetTypes: EntityType[] = this.hasBookmarks() ? ["group"] : ["group", "column"];
    const selectedEntitiesIdsMap = new Set(this.selectedEntities().map(entity => entity.id));

    const target = await firstValueFrom(
      this.bookmarkDialogService.openLocationPickerDialog({ allowedTargetTypes, selectedEntitiesIdsMap }),
    );
    if (target) {
      this.bookmarksFacade.bulkMove({ target });
    }
  }
  protected async delete() {
    const isDeleted = await firstValueFrom(
      this.confirmationService.confirm({
        message: this.translateService.instant("ACTION_TOOLBAR.DELETE_CONFIRMATION_MESSAGE"),
        confirmText: this.translateService.instant("COMMON.BUTTON.DELETE"),
      }),
    );

    if (isDeleted) {
      this.bookmarksFacade.bulkRemove();
    }
  }
  // ==================== Methods ==================================================
  private hasBookmarks() {
    return this.selectedEntities().find(entity => entity.type === "bookmark") ? true : false;
  }
  // ==================== ControlValueAccessor =====================================
}
