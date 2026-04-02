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
      "border border-accent-600 hover:border-accent-700 active:border-accent-800 dark:border-accent-500 dark:hover:border-accent-600 dark:active:border-accent-700 bg-accent-600 hover:bg-accent-700 active:bg-accent-800 dark:bg-accent-500 dark:hover:bg-accent-600 dark:active:bg-accent-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-accent-600 dark:focus-visible:ring-accent-500 ",
    outline:
      "border border-accent-600 hover:border-accent-600 active:border-accent-600 dark:border-accent-500 dark:hover:border-accent-500 dark:active:border-accent-500 bg-transparent hover:bg-accent-500/10 active:bg-accent-500/20 dark:hover:bg-accent-900/40 dark:active:bg-accent-900/60 text-accent-600 hover:text-accent-600 active:text-accent-600 dark:text-accent-500 dark:hover:text-accent-500 dark:active:text-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-accent-600 dark:focus-visible:ring-accent-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-accent-500/10 active:bg-accent-500/20 dark:hover:bg-accent-900/40 dark:active:bg-accent-900/60 text-accent-600 hover:text-accent-600 active:text-accent-600 dark:text-accent-500 dark:hover:text-accent-500 dark:active:text-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-accent-600 dark:focus-visible:ring-accent-500",
  },
  secondary: {
    solid:
      "border border-secondary-600 hover:border-secondary-700 active:border-secondary-800 dark:border-secondary-500 dark:hover:border-secondary-600 dark:active:border-secondary-700 bg-secondary-600 hover:bg-secondary-700 active:bg-secondary-800 dark:bg-secondary-500 dark:hover:bg-secondary-600 dark:active:bg-secondary-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-secondary-900 focus-visible:ring-secondary-600 dark:focus-visible:ring-secondary-500 ",
    outline:
      "border border-secondary-600 hover:border-secondary-600 active:border-secondary-600 dark:border-secondary-500 dark:hover:border-secondary-500 dark:active:border-secondary-500 bg-transparent hover:bg-secondary-500/10 active:bg-secondary-500/20 dark:hover:bg-secondary-900/40 dark:active:bg-secondary-900/60 text-secondary-600 hover:text-secondary-600 active:text-secondary-600 dark:text-secondary-500 dark:hover:text-secondary-500 dark:active:text-secondary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-secondary-900 focus-visible:ring-secondary-600 dark:focus-visible:ring-secondary-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-secondary-500/10 active:bg-secondary-500/20 dark:hover:bg-secondary-900/40 dark:active:bg-secondary-900/60 text-secondary-600 hover:text-secondary-600 active:text-secondary-600 dark:text-secondary-500 dark:hover:text-secondary-500 dark:active:text-secondary-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-secondary-900 focus-visible:ring-secondary-600 dark:focus-visible:ring-secondary-500",
  },
  success: {
    solid:
      "border border-success-600 hover:border-success-700 active:border-success-800 dark:border-success-500 dark:hover:border-success-600 dark:active:border-success-700 bg-success-600 hover:bg-success-700 active:bg-success-800 dark:bg-success-500 dark:hover:bg-success-600 dark:active:bg-success-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-success-600 dark:focus-visible:ring-success-500 ",
    outline:
      "border border-success-600 hover:border-success-600 active:border-success-600 dark:border-success-500 dark:hover:border-success-500 dark:active:border-success-500 bg-transparent hover:bg-success-500/10 active:bg-success-500/20 dark:hover:bg-success-900/40 dark:active:bg-success-900/60 text-success-600 hover:text-success-600 active:text-success-600 dark:text-success-500 dark:hover:text-success-500 dark:active:text-success-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-success-600 dark:focus-visible:ring-success-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-success-500/10 active:bg-success-500/20 dark:hover:bg-success-900/40 dark:active:bg-success-900/60 text-success-600 hover:text-success-600 active:text-success-600 dark:text-success-500 dark:hover:text-success-500 dark:active:text-success-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-success-600 dark:focus-visible:ring-success-500",
  },
  info: {
    solid:
      "border border-info-600 hover:border-info-700 active:border-info-800 dark:border-info-500 dark:hover:border-info-600 dark:active:border-info-700 bg-info-600 hover:bg-info-700 active:bg-info-800 dark:bg-info-500 dark:hover:bg-info-600 dark:active:bg-info-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-info-600 dark:focus-visible:ring-info-500 ",
    outline:
      "border border-info-600 hover:border-info-600 active:border-info-600 dark:border-info-500 dark:hover:border-info-500 dark:active:border-info-500 bg-transparent hover:bg-info-500/10 active:bg-info-500/20 dark:hover:bg-info-900/40 dark:active:bg-info-900/60 text-info-600 hover:text-info-600 active:text-info-600 dark:text-info-500 dark:hover:text-info-500 dark:active:text-info-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-info-600 dark:focus-visible:ring-info-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-info-500/10 active:bg-info-500/20 dark:hover:bg-info-900/40 dark:active:bg-info-900/60 text-info-600 hover:text-info-600 active:text-info-600 dark:text-info-500 dark:hover:text-info-500 dark:active:text-info-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-info-600 dark:focus-visible:ring-info-500",
  },
  warning: {
    solid:
      "border border-warning-600 hover:border-warning-700 active:border-warning-800 dark:border-warning-500 dark:hover:border-warning-600 dark:active:border-warning-700 bg-warning-600 hover:bg-warning-700 active:bg-warning-800 dark:bg-warning-500 dark:hover:bg-warning-600 dark:active:bg-warning-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-warning-600 dark:focus-visible:ring-warning-500 ",
    outline:
      "border border-warning-600 hover:border-warning-600 active:border-warning-600 dark:border-warning-500 dark:hover:border-warning-500 dark:active:border-warning-500 bg-transparent hover:bg-warning-500/10 active:bg-warning-500/20 dark:hover:bg-warning-900/40 dark:active:bg-warning-900/60 text-warning-600 hover:text-warning-600 active:text-warning-600 dark:text-warning-500 dark:hover:text-warning-500 dark:active:text-warning-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-warning-600 dark:focus-visible:ring-warning-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-warning-500/10 active:bg-warning-500/20 dark:hover:bg-warning-900/40 dark:active:bg-warning-900/60 text-warning-600 hover:text-warning-600 active:text-warning-600 dark:text-warning-500 dark:hover:text-warning-500 dark:active:text-warning-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-warning-600 dark:focus-visible:ring-warning-500",
  },
  help: {
    solid:
      "border border-help-600 hover:border-help-700 active:border-help-800 dark:border-help-500 dark:hover:border-help-600 dark:active:border-help-700 bg-help-600 hover:bg-help-700 active:bg-help-800 dark:bg-help-500 dark:hover:bg-help-600 dark:active:bg-help-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-help-600 dark:focus-visible:ring-help-500 ",
    outline:
      "border border-help-600 hover:border-help-600 active:border-help-600 dark:border-help-500 dark:hover:border-help-500 dark:active:border-help-500 bg-transparent hover:bg-help-500/10 active:bg-help-500/20 dark:hover:bg-help-900/40 dark:active:bg-help-900/60 text-help-600 hover:text-help-600 active:text-help-600 dark:text-help-500 dark:hover:text-help-500 dark:active:text-help-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-help-600 dark:focus-visible:ring-help-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-help-500/10 active:bg-help-500/20 dark:hover:bg-help-900/40 dark:active:bg-help-900/60 text-help-600 hover:text-help-600 active:text-help-600 dark:text-help-500 dark:hover:text-help-500 dark:active:text-help-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-help-600 dark:focus-visible:ring-help-500",
  },
  danger: {
    solid:
      "border border-danger-600 hover:border-danger-700 active:border-danger-800 dark:border-danger-500 dark:hover:border-danger-600 dark:active:border-danger-700 bg-danger-600 hover:bg-danger-700 active:bg-danger-800 dark:bg-danger-500 dark:hover:bg-danger-600 dark:active:bg-danger-700 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-danger-600 dark:focus-visible:ring-danger-500 ",
    outline:
      "border border-danger-600 hover:border-danger-600 active:border-danger-600 dark:border-danger-500 dark:hover:border-danger-500 dark:active:border-danger-500 bg-transparent hover:bg-danger-500/10 active:bg-danger-500/20 dark:hover:bg-danger-900/40 dark:active:bg-danger-900/60 text-danger-600 hover:text-danger-600 active:text-danger-600 dark:text-danger-500 dark:hover:text-danger-500 dark:active:text-danger-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-danger-600 dark:focus-visible:ring-danger-500",
    ghost:
      "border border-transparent bg-transparent hover:bg-danger-500/10 active:bg-danger-500/20 dark:hover:bg-danger-900/40 dark:active:bg-danger-900/60 text-danger-600 hover:text-danger-600 active:text-danger-600 dark:text-danger-500 dark:hover:text-danger-500 dark:active:text-danger-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900 focus-visible:ring-danger-600 dark:focus-visible:ring-danger-500",
  },
};

export const routerLinkActiveClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "border-accent-800 dark:border-accent-700 bg-accent-800 dark:bg-accent-700",
    outline: "bg-accent-500/30 dark:bg-accent-900/60",
    ghost: "bg-accent-500/30 dark:bg-accent-900/60",
  },
  secondary: {
    solid: "border-primary-800 dark:border-primary-700 bg-primary-800 dark:bg-primary-700",
    outline: "bg-primary-500/30 dark:bg-primary-900/60",
    ghost: "bg-primary-500/30 dark:bg-primary-900/60",
  },
  success: {
    solid: "border-success-800 dark:border-success-700 bg-success-800 dark:bg-success-700",
    outline: "bg-success-500/30 dark:bg-success-900/60",
    ghost: "bg-success-500/30 dark:bg-success-900/60",
  },
  info: {
    solid: "border-info-800 dark:border-info-700 bg-info-800 dark:bg-info-700",
    outline: "bg-info-500/30 dark:bg-info-900/60",
    ghost: "bg-info-500/30 dark:bg-info-900/60",
  },
  warning: {
    solid: "border-warning-800 dark:border-warning-700 bg-warning-800 dark:bg-warning-700",
    outline: "bg-warning-500/30 dark:bg-warning-900/60",
    ghost: "bg-warning-500/30 dark:bg-warning-900/60",
  },
  help: {
    solid: "border-help-800 dark:border-help-700 bg-help-800 dark:bg-help-700",
    outline: "bg-help-500/30 dark:bg-help-900/60",
    ghost: "bg-help-500/30 dark:bg-help-900/60",
  },
  danger: {
    solid: "border-danger-800 dark:border-danger-700 bg-danger-800 dark:bg-danger-700",
    outline: "bg-danger-500/30 dark:bg-danger-900/60",
    ghost: "bg-danger-500/30 dark:bg-danger-900/60",
  },
};

export const buttonDisabledBaseClasses = "disabled:opacity-50 disabled:cursor-not-allowed";

export const linkDisabledBaseClasses =
  "aria-disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:pointer-events-none";
