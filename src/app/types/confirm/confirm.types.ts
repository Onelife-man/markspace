import type { LucideIconData } from "lucide-angular";

export type ConfirmType = "danger" | "success" | "warning" | "info";

export interface ConfirmDialogData {
  type: ConfirmType;
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
}

export interface ConfirmIcons extends Record<ConfirmType, LucideIconData> {
  close: LucideIconData;
}
