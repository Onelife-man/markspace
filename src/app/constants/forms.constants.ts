import type { InputSize } from "@app/types/forms";

export const formSizeClasses: Record<InputSize, string> = {
  small: "pl-1 pr-1 pt-1 pb-1 text-sm gap-1",
  medium: "pl-2 pr-2 pt-2 pb-2 text-base gap-2",
  large: "pl-3 pr-3 pt-3 pb-3 text-lg gap-3",
};

export const formIconSizeMap: Record<InputSize, number> = {
  small: 20,
  medium: 24,
  large: 28,
};

export const formIconSizeClass: Record<InputSize, string> = {
  small: "left-1",
  medium: "left-2",
  large: "left-3",
};

export const paddingLeftClasses: Record<InputSize, string> = {
  small: `pl-7`,
  medium: `pl-10`,
  large: `pl-13`,
};
