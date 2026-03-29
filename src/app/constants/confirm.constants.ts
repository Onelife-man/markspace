import type { ButtonSeverity } from "@app/types/button";
import type { ConfirmType } from "@app/types/confirm";

export const severityMap: Record<ConfirmType, ButtonSeverity> = {
  danger: "danger",
  warning: "warning",
  info: "primary",
  success: "success",
};
export const XVariantClass: Record<ConfirmType, string> = {
  danger: "text-danger-500",
  warning: "text-warning-500",
  info: "text-info-500",
  success: "text-success-500",
};
