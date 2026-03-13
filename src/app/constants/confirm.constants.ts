import type { ButtonSeverity } from "@app/types/button";
import type { ConfirmType } from "@app/types/confirm";

export const severityMap: Record<ConfirmType, ButtonSeverity> = {
  danger: "danger",
  warning: "warning",
  info: "primary",
  success: "success",
};
export const XVariantClass: Record<ConfirmType, string> = {
  danger: "text-red-500",
  warning: "text-amber-500",
  info: "text-sky-500",
  success: "text-emerald-500",
};
