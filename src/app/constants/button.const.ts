import type { ButtonIconPosition, ButtonSeverity, ButtonSize, ButtonVariant } from "@app/types/button";

export const sizeClasses: Record<ButtonSize, string> = {
  small: "px-2 py-1 text-sm gap-1",
  medium: "px-4 py-2 text-base gap-2",
  large: "px-6 py-3 text-lg gap-3",
};
export const sizeClassesIconOnly: Record<ButtonSize, string> = {
  small: "px-1 py-1 text-sm",
  medium: "px-2 py-2 text-base",
  large: "px-3 py-3 text-lg",
};

export const iconPosClasses: Record<ButtonIconPosition, string> = {
  left: "flex-row",
  right: "flex-row-reverse",
  top: "flex-col",
  bottom: "flex-col-reverse",
};

export const iconSizeMap: Record<ButtonSize, number> = {
  small: 20,
  medium: 24,
  large: 28,
};

export const variantClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid:
      "bg-accent-600 text-white hover:bg-accent-700 active:bg-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:bg-accent-500 dark:hover:bg-accent-400 dark:active:bg-accent-600 dark:focus-visible:ring-accent-400 dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-accent-500 text-accent-600 hover:bg-accent-50 hover:border-accent-600 hover:text-accent-700 active:bg-accent-100 active:border-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:border-accent-400 dark:text-accent-400 dark:hover:bg-accent-900/40 dark:hover:border-accent-300 dark:hover:text-accent-300 dark:active:bg-accent-900/60 dark:focus-visible:ring-accent-400 dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-accent-600 hover:bg-accent-50 hover:text-accent-700 active:bg-accent-100 active:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:text-accent-400 dark:hover:bg-accent-900/40 dark:hover:text-accent-300 dark:active:bg-accent-900/60 dark:focus-visible:ring-accent-400 dark:focus-visible:ring-offset-primary-900",
  },
  secondary: {
    solid:
      "bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 dark:bg-primary-500 dark:hover:bg-primary-400 dark:active:bg-primary-600 dark:focus-visible:ring-primary-400 dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-primary-400 text-primary-600 hover:bg-primary-100 hover:border-primary-500 active:bg-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 dark:border-primary-500 dark:text-primary-300 dark:hover:bg-primary-700/50 dark:hover:border-primary-400 dark:hover:text-primary-200 dark:active:bg-primary-700 dark:focus-visible:ring-primary-500 dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-primary-600 hover:bg-primary-100 hover:text-primary-700 active:bg-primary-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 dark:text-primary-300 dark:hover:bg-primary-700/50 dark:hover:text-primary-200 dark:active:bg-primary-700 dark:focus-visible:ring-primary-500 dark:focus-visible:ring-offset-primary-900",
  },
  success: {
    solid:
      "bg-success-600 text-white hover:bg-success-700 active:bg-success-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-500 focus-visible:ring-offset-2 dark:hover:bg-success-500 dark:active:bg-success-700 dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-success-500 text-success-600 hover:bg-success-50 hover:border-success-600 active:bg-success-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-500 focus-visible:ring-offset-2 dark:border-success-500 dark:text-success-400 dark:hover:bg-success-900/40 dark:hover:border-success-400 dark:hover:text-success-300 dark:active:bg-success-900/60 dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-success-600 hover:bg-success-50 hover:text-success-700 active:bg-success-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-success-500 focus-visible:ring-offset-2 dark:text-success-400 dark:hover:bg-success-900/40 dark:hover:text-success-300 dark:active:bg-success-900/60 dark:focus-visible:ring-offset-primary-900",
  },
  info: {
    solid:
      "bg-info-600 text-white hover:bg-info-700 active:bg-info-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-500 focus-visible:ring-offset-2 dark:hover:bg-info-500 dark:active:bg-info-700 dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-info-500 text-info-600 hover:bg-info-50 hover:border-info-600 active:bg-info-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-500 focus-visible:ring-offset-2 dark:border-info-500 dark:text-info-400 dark:hover:bg-info-900/40 dark:hover:border-info-400 dark:hover:text-info-300 dark:active:bg-info-900/60 dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-info-600 hover:bg-info-50 hover:text-info-700 active:bg-info-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-500 focus-visible:ring-offset-2 dark:text-info-400 dark:hover:bg-info-900/40 dark:hover:text-info-300 dark:active:bg-info-900/60 dark:focus-visible:ring-offset-primary-900",
  },
  warning: {
    solid:
      "bg-warning-500 text-white hover:bg-warning-600 active:bg-warning-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning-400 focus-visible:ring-offset-2 dark:text-primary-900 dark:hover:bg-warning-400 dark:active:bg-warning-600 dark:active:text-white dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-warning-400 text-warning-600 hover:bg-warning-50 hover:border-warning-500 active:bg-warning-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning-400 focus-visible:ring-offset-2 dark:border-warning-400 dark:text-warning-400 dark:hover:bg-warning-900/40 dark:hover:border-warning-300 dark:hover:text-warning-300 dark:active:bg-warning-900/60  dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-warning-600 hover:bg-warning-50 hover:text-warning-700 active:bg-warning-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning-400 focus-visible:ring-offset-2 dark:text-warning-400 dark:hover:bg-warning-900/40 dark:hover:text-warning-300 dark:active:bg-warning-900/60 dark:focus-visible:ring-offset-primary-900",
  },
  help: {
    solid:
      "bg-help-600 text-white hover:bg-help-700 active:bg-help-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-help-500 focus-visible:ring-offset-2 dark:hover:bg-help-500 dark:active:bg-help-700 dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-help-500 text-help-600 hover:bg-help-50 hover:border-help-600 active:bg-help-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-help-500 focus-visible:ring-offset-2 dark:border-help-500 dark:text-help-400 dark:hover:bg-help-900/40 dark:hover:border-help-400 dark:hover:text-help-300 dark:active:bg-help-900/60 dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-help-600 hover:bg-help-50 hover:text-help-700 active:bg-help-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-help-500 focus-visible:ring-offset-2 dark:text-help-400 dark:hover:bg-help-900/40 dark:hover:text-help-300 dark:active:bg-help-900/60 dark:focus-visible:ring-offset-primary-900",
  },
  danger: {
    solid:
      "bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-500 focus-visible:ring-offset-2 dark:hover:bg-danger-500 dark:active:bg-danger-700 dark:focus-visible:ring-offset-primary-900",
    outline:
      "border border-danger-500 text-danger-600 hover:bg-danger-50 hover:border-danger-600 active:bg-danger-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-500 focus-visible:ring-offset-2 dark:border-danger-500 dark:text-danger-400 dark:hover:bg-danger-900/40 dark:hover:border-danger-400 dark:hover:text-danger-300 dark:active:bg-danger-900/60 dark:focus-visible:ring-offset-primary-900",
    ghost:
      "text-danger-600 hover:bg-danger-50 hover:text-danger-700 active:bg-danger-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-500 focus-visible:ring-offset-2 dark:text-danger-400 dark:hover:bg-danger-900/40 dark:hover:text-danger-300 dark:active:bg-danger-900/60 dark:focus-visible:ring-offset-primary-900",
  },
};

export const routerLinkActiveClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "bg-accent-800 dark:bg-accent-700 text-white",
    outline: "bg-accent-600 text-white border-accent-600 dark:bg-accent-500 dark:border-accent-500",
    ghost: "bg-accent-100 text-accent-700 font-semibold dark:bg-accent-900/50 dark:text-accent-300",
  },
  secondary: {
    solid: "bg-primary-800 dark:bg-primary-700 text-white",
    outline: "bg-primary-600 text-white border-primary-600 dark:bg-primary-500 dark:border-primary-500",
    ghost: "bg-primary-100 text-primary-700 font-semibold dark:bg-primary-900/50 dark:text-primary-300",
  },
  success: {
    solid: "bg-success-800 dark:bg-success-700 text-white",
    outline: "bg-success-600 text-white border-success-600 dark:bg-success-500 dark:border-success-500",
    ghost: "bg-success-100 text-success-700 font-semibold dark:bg-success-900/50 dark:text-success-300",
  },
  info: {
    solid: "bg-info-800 dark:bg-info-700 text-white",
    outline: "bg-info-600 text-white border-info-600 dark:bg-info-500 dark:border-info-500",
    ghost: "bg-info-100 text-info-700 font-semibold dark:bg-info-900/50 dark:text-info-300",
  },
  warning: {
    solid: "bg-warning-700 text-white dark:bg-warning-600",
    outline: "bg-warning-600 text-white border-warning-600 dark:bg-warning-500 dark:border-warning-500",
    ghost: "bg-warning-100 text-warning-700 font-semibold dark:bg-warning-900/50 dark:text-warning-300",
  },
  help: {
    solid: "bg-help-800 dark:bg-help-700 text-white",
    outline: "bg-help-600 text-white border-help-600 dark:bg-help-500 dark:border-help-500",
    ghost: "bg-help-100 text-help-700 font-semibold dark:bg-help-900/50 dark:text-help-300",
  },
  danger: {
    solid: "bg-danger-800 dark:bg-danger-700 text-white",
    outline: "bg-danger-600 text-white border-danger-600 dark:bg-danger-500 dark:border-danger-500",
    ghost: "bg-danger-100 text-danger-700 font-semibold dark:bg-danger-900/50 dark:text-danger-300",
  },
};

export const buttonDisabledBaseClasses = "disabled:opacity-60 disabled:cursor-not-allowed";

export const linkDisabledBaseClasses =
  "aria-disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:pointer-events-none";

export const buttonDisabledClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "disabled:bg-accent-300 dark:disabled:bg-accent-950 dark:disabled:text-accent-600",
    outline:
      "disabled:border-accent-200 disabled:text-accent-300 dark:disabled:border-accent-900 dark:disabled:text-accent-800",
    ghost: "disabled:text-accent-300 dark:disabled:text-accent-800",
  },
  secondary: {
    solid: "disabled:bg-primary-300 dark:disabled:bg-primary-800 dark:disabled:text-primary-500",
    outline:
      "disabled:border-primary-200 disabled:text-primary-300 dark:disabled:border-primary-700 dark:disabled:text-primary-600",
    ghost: "disabled:text-primary-300 dark:disabled:text-primary-600",
  },
  success: {
    solid: "disabled:bg-success-300 dark:disabled:bg-success-950 dark:disabled:text-success-600",
    outline:
      "disabled:border-success-200 disabled:text-success-300 dark:disabled:border-success-900 dark:disabled:text-success-800 ",
    ghost: "disabled:text-success-300 dark:disabled:text-success-800 ",
  },
  info: {
    solid: "disabled:bg-info-300 dark:disabled:bg-info-950 dark:disabled:text-info-600",
    outline:
      "disabled:border-info-200 disabled:text-info-300 dark:disabled:border-info-900 dark:disabled:text-info-800",
    ghost: "disabled:text-info-300 dark:disabled:text-info-800 ",
  },
  warning: {
    solid: "disabled:bg-warning-200 dark:disabled:bg-warning-950 dark:disabled:text-warning-700",
    outline:
      "disabled:border-warning-200 disabled:text-warning-300 dark:disabled:border-warning-900 dark:disabled:text-warning-800",
    ghost: "disabled:text-warning-300 dark:disabled:text-warning-800",
  },
  help: {
    solid: "disabled:bg-help-300 dark:disabled:bg-help-950 dark:disabled:text-help-600",
    outline:
      "disabled:border-help-200 disabled:text-help-300 dark:disabled:border-help-900 dark:disabled:text-help-800",
    ghost: "disabled:text-help-300 dark:disabled:text-help-800",
  },
  danger: {
    solid: "disabled:bg-danger-300 dark:disabled:bg-danger-950 dark:disabled:text-danger-600 ",
    outline:
      "disabled:border-danger-200 disabled:text-danger-300 dark:disabled:border-danger-900 dark:disabled:text-danger-800",
    ghost: "disabled:text-danger-300 dark:disabled:text-danger-800",
  },
};

export const linkDisabledClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "aria-disabled:bg-accent-300 dark:aria-disabled:bg-accent-950 dark:aria-disabled:text-accent-600",
    outline:
      "aria-disabled:border-accent-200 aria-disabled:text-accent-300 dark:aria-disabled:border-accent-900 dark:aria-disabled:text-accent-800",
    ghost: "aria-disabled:text-accent-300 dark:aria-disabled:text-accent-800",
  },
  secondary: {
    solid: "aria-disabled:bg-primary-300 dark:aria-disabled:bg-primary-800 dark:aria-disabled:text-primary-500",
    outline:
      "aria-disabled:border-primary-200 aria-disabled:text-primary-300 dark:aria-disabled:border-primary-700 dark:aria-disabled:text-primary-600",
    ghost: "aria-disabled:text-primary-300 dark:aria-disabled:text-primary-600",
  },
  success: {
    solid: "aria-disabled:bg-success-300 dark:aria-disabled:bg-success-950 dark:aria-disabled:text-success-600",
    outline:
      "aria-disabled:border-success-200 aria-disabled:text-success-300 dark:aria-disabled:border-success-900 dark:aria-disabled:text-success-800 ",
    ghost: "aria-disabled:text-success-300 dark:aria-disabled:text-success-800 ",
  },
  info: {
    solid: "aria-disabled:bg-info-300 dark:aria-disabled:bg-info-950 dark:aria-disabled:text-info-600",
    outline:
      "aria-disabled:border-info-200 aria-disabled:text-info-300 dark:aria-disabled:border-info-900 dark:aria-disabled:text-info-800",
    ghost: "aria-disabled:text-info-300 dark:aria-disabled:text-info-800 ",
  },
  warning: {
    solid: "aria-disabled:bg-warning-200 dark:aria-disabled:bg-warning-950 dark:aria-disabled:text-warning-700",
    outline:
      "aria-disabled:border-warning-200 aria-disabled:text-warning-300 dark:aria-disabled:border-warning-900 dark:aria-disabled:text-warning-800",
    ghost: "aria-disabled:text-warning-300 dark:aria-disabled:text-warning-800",
  },
  help: {
    solid: "aria-disabled:bg-help-300 dark:aria-disabled:bg-help-950 dark:aria-disabled:text-help-600",
    outline:
      "aria-disabled:border-help-200 aria-disabled:text-help-300 dark:aria-disabled:border-help-900 dark:aria-disabled:text-help-800",
    ghost: "aria-disabled:text-help-300 dark:aria-disabled:text-help-800",
  },
  danger: {
    solid: "aria-disabled:bg-danger-300 dark:aria-disabled:bg-danger-950 dark:aria-disabled:text-danger-600 ",
    outline:
      "aria-disabled:border-danger-200 aria-disabled:text-danger-300 dark:aria-disabled:border-danger-900 dark:aria-disabled:text-danger-800",
    ghost: "aria-disabled:text-danger-300 dark:aria-disabled:text-danger-800",
  },
};
