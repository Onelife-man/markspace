import { Dialog } from "@angular/cdk/dialog";
import { inject, Injectable } from "@angular/core";
import { ConfirmDialogComponent } from "@app/shared/components";
import type { ConfirmDialogData } from "@app/types/confirm";
import { TranslateService } from "@ngx-translate/core";
import type { Observable } from "rxjs";

interface ConfirmPayload {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Injectable({
  providedIn: "root",
})
export class ConfirmationService {
  private readonly dialog = inject(Dialog);
  private readonly translateService = inject(TranslateService);

  public confirm(payload: ConfirmPayload): Observable<boolean | undefined> {
    const data: ConfirmDialogData = {
      title: payload.title || this.translateService.instant("CONFIRMATION.TITLE"),
      message: payload.message,
      confirmText: payload.confirmText || this.translateService.instant("CONFIRMATION.CONFIRM"),
      cancelText: payload.cancelText || this.translateService.instant("CONFIRMATION.CANCEL"),
    };

    const dialogRef = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data,
      maxWidth: "350px",
      disableClose: true,
      hasBackdrop: true,
      backdropClass: "cdk-overlay-dark-backdrop",
    });

    return dialogRef.closed;
  }
}
