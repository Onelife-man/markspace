import type { RadioSize } from "@app/types/forms";

export const radioSizeClasses: Record<RadioSize, string> = {
  small: "px-2 py-1 text-sm gap-1",
  medium: "px-4 py-2 text-base gap-2",
  large: "px-6 py-3 text-lg gap-3",
};

export const radioSizeClassesIconOnly: Record<RadioSize, string> = {
  small: "px-1 py-1 text-sm",
  medium: "px-2 py-2 text-base",
  large: "px-3 py-3 text-lg",
};
