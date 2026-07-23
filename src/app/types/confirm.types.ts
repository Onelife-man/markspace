import type { LucideIcon } from "@lucide/angular";

export type ConfirmType = "danger" | "success" | "warning" | "info";

export interface ConfirmDialogData {
  type: ConfirmType;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
}

export interface ConfirmIcons extends Record<ConfirmType, LucideIcon> {
  close: LucideIcon;
}
