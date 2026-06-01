import type { CheckboxSize } from "@app/types/checkbox";

export const checkboxSizeClasses: Record<CheckboxSize, string> = {
  small: "h-4 w-4",
  medium: "h-5 w-5",
  large: "h-6 w-6",
};

export const checkboxIconSizeMap: Record<CheckboxSize, number> = {
  small: 14,
  medium: 18,
  large: 22,
};
