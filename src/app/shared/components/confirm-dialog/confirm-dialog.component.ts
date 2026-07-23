import { ButtonComponent } from "../button/button.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { severityMap, XVariantClass } from "@app/constants/confirm.constants";
import type { ConfirmDialogData, ConfirmIcons } from "@app/types/confirm.types";
import { LucideInfo, LucideOctagonAlert, LucideTriangleAlert, LucideX, LucideDynamicIcon } from "@lucide/angular";

@Component({
  selector: "app-confirm-dialog",
  imports: [ButtonComponent, LucideDynamicIcon],
  templateUrl: "./confirm-dialog.component.html",
  styleUrl: "./confirm-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: "alertdialog",
    "[attr.aria-labelledby]": "'dialog-title'",
    "[attr.aria-describedby]": "'dialog-desc'",
    class:
      "block text-base rounded-sm border border-primary-200 dark:border-primary-700 bg-primary-50 dark:bg-primary-800 shadow-md overflow-hidden",
  },
})
export class ConfirmDialogComponent {
  public readonly dialogRef: DialogRef<boolean> = inject(DialogRef);
  public readonly data: ConfirmDialogData = inject(DIALOG_DATA);

  protected readonly icons: ConfirmIcons = {
    close: LucideX,
    warning: LucideTriangleAlert,
    danger: LucideOctagonAlert,
    success: LucideInfo,
    info: LucideInfo,
  };

  protected readonly XClass = computed(() => XVariantClass[this.data.type]);
  protected readonly confirmButtonSeverity = computed(() => severityMap[this.data.type]);

  public onConfirm(): void {
    this.dialogRef.close(true);
  }
  public onCancel(): void {
    this.dialogRef.close(false);
  }
}
