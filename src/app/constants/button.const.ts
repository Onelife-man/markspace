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
      "bg-indigo-600 text-white hover:bg-indigo-700 active:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:active:bg-indigo-600 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-indigo-500 text-indigo-600 hover:bg-indigo-50 hover:border-indigo-600 hover:text-indigo-700 active:bg-indigo-100 active:border-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-indigo-400 dark:text-indigo-400 dark:hover:bg-indigo-900/40 dark:hover:border-indigo-300 dark:hover:text-indigo-300 dark:active:bg-indigo-900/60 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 active:bg-indigo-100 active:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-indigo-400 dark:hover:bg-indigo-900/40 dark:hover:text-indigo-300 dark:active:bg-indigo-900/60 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-gray-900",
  },
  secondary: {
    solid:
      "bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2 dark:bg-gray-500 dark:hover:bg-gray-400 dark:active:bg-gray-600 dark:focus-visible:ring-gray-400 dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-gray-400 text-gray-600 hover:bg-gray-100 hover:border-gray-500 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 dark:border-gray-500 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:border-gray-400 dark:hover:text-gray-200 dark:active:bg-gray-700 dark:focus-visible:ring-gray-500 dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-gray-600 hover:bg-gray-100 hover:text-gray-700 active:bg-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-gray-200 dark:active:bg-gray-700 dark:focus-visible:ring-gray-500 dark:focus-visible:ring-offset-gray-900",
  },
  success: {
    solid:
      "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:hover:bg-emerald-500 dark:active:bg-emerald-700 dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-emerald-500 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-600 active:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:border-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-900/40 dark:hover:border-emerald-400 dark:hover:text-emerald-300 dark:active:bg-emerald-900/60 dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 active:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:text-emerald-400 dark:hover:bg-emerald-900/40 dark:hover:text-emerald-300 dark:active:bg-emerald-900/60 dark:focus-visible:ring-offset-gray-900",
  },
  info: {
    solid:
      "bg-sky-600 text-white hover:bg-sky-700 active:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:hover:bg-sky-500 dark:active:bg-sky-700 dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-sky-500 text-sky-600 hover:bg-sky-50 hover:border-sky-600 active:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:border-sky-500 dark:text-sky-400 dark:hover:bg-sky-900/40 dark:hover:border-sky-400 dark:hover:text-sky-300 dark:active:bg-sky-900/60 dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-sky-600 hover:bg-sky-50 hover:text-sky-700 active:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 dark:text-sky-400 dark:hover:bg-sky-900/40 dark:hover:text-sky-300 dark:active:bg-sky-900/60 dark:focus-visible:ring-offset-gray-900",
  },
  warning: {
    solid:
      "bg-amber-500 text-white hover:bg-amber-600 active:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 dark:text-gray-900 dark:hover:bg-amber-400 dark:active:bg-amber-600 dark:active:text-white dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-amber-400 text-amber-600 hover:bg-amber-50 hover:border-amber-500 active:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 dark:border-amber-400 dark:text-amber-400 dark:hover:bg-amber-900/40 dark:hover:border-amber-300 dark:hover:text-amber-300 dark:active:bg-amber-900/60  dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-amber-600 hover:bg-amber-50 hover:text-amber-700 active:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 dark:text-amber-400 dark:hover:bg-amber-900/40 dark:hover:text-amber-300 dark:active:bg-amber-900/60 dark:focus-visible:ring-offset-gray-900",
  },
  help: {
    solid:
      "bg-violet-600 text-white hover:bg-violet-700 active:bg-violet-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:hover:bg-violet-500 dark:active:bg-violet-700 dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-violet-500 text-violet-600 hover:bg-violet-50 hover:border-violet-600 active:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:border-violet-500 dark:text-violet-400 dark:hover:bg-violet-900/40 dark:hover:border-violet-400 dark:hover:text-violet-300 dark:active:bg-violet-900/60 dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-violet-600 hover:bg-violet-50 hover:text-violet-700 active:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:text-violet-400 dark:hover:bg-violet-900/40 dark:hover:text-violet-300 dark:active:bg-violet-900/60 dark:focus-visible:ring-offset-gray-900",
  },
  danger: {
    solid:
      "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:hover:bg-red-500 dark:active:bg-red-700 dark:focus-visible:ring-offset-gray-900",
    outline:
      "border border-red-500 text-red-600 hover:bg-red-50 hover:border-red-600 active:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:border-red-500 dark:text-red-400 dark:hover:bg-red-900/40 dark:hover:border-red-400 dark:hover:text-red-300 dark:active:bg-red-900/60 dark:focus-visible:ring-offset-gray-900",
    ghost:
      "text-red-600 hover:bg-red-50 hover:text-red-700 active:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 dark:text-red-400 dark:hover:bg-red-900/40 dark:hover:text-red-300 dark:active:bg-red-900/60 dark:focus-visible:ring-offset-gray-900",
  },
};

export const routerLinkActiveClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "bg-indigo-800 dark:bg-indigo-700 text-white",
    outline: "bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500",
    ghost: "bg-indigo-100 text-indigo-700 font-semibold dark:bg-indigo-900/50 dark:text-indigo-300",
  },
  secondary: {
    solid: "bg-gray-800 dark:bg-gray-700 text-white",
    outline: "bg-gray-600 text-white border-gray-600 dark:bg-gray-500 dark:border-gray-500",
    ghost: "bg-gray-100 text-gray-700 font-semibold dark:bg-gray-900/50 dark:text-gray-300",
  },
  success: {
    solid: "bg-emerald-800 dark:bg-emerald-700 text-white",
    outline: "bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500",
    ghost: "bg-emerald-100 text-emerald-700 font-semibold dark:bg-emerald-900/50 dark:text-emerald-300",
  },
  info: {
    solid: "bg-sky-800 dark:bg-sky-700 text-white",
    outline: "bg-sky-600 text-white border-sky-600 dark:bg-sky-500 dark:border-sky-500",
    ghost: "bg-sky-100 text-sky-700 font-semibold dark:bg-sky-900/50 dark:text-sky-300",
  },
  warning: {
    solid: "bg-amber-700 text-white dark:bg-amber-600",
    outline: "bg-amber-600 text-white border-amber-600 dark:bg-amber-500 dark:border-amber-500",
    ghost: "bg-amber-100 text-amber-700 font-semibold dark:bg-amber-900/50 dark:text-amber-300",
  },
  help: {
    solid: "bg-violet-800 dark:bg-violet-700 text-white",
    outline: "bg-violet-600 text-white border-violet-600 dark:bg-violet-500 dark:border-violet-500",
    ghost: "bg-violet-100 text-violet-700 font-semibold dark:bg-violet-900/50 dark:text-violet-300",
  },
  danger: {
    solid: "bg-red-800 dark:bg-red-700 text-white",
    outline: "bg-red-600 text-white border-red-600 dark:bg-red-500 dark:border-red-500",
    ghost: "bg-red-100 text-red-700 font-semibold dark:bg-red-900/50 dark:text-red-300",
  },
};

export const buttonDisabledBaseClasses = "disabled:opacity-60 disabled:cursor-not-allowed";

export const linkDisabledBaseClasses =
  "aria-disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:pointer-events-none";

export const buttonDisabledClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "disabled:bg-indigo-300 dark:disabled:bg-indigo-950 dark:disabled:text-indigo-600",
    outline:
      "disabled:border-indigo-200 disabled:text-indigo-300 dark:disabled:border-indigo-900 dark:disabled:text-indigo-800",
    ghost: "disabled:text-indigo-300 dark:disabled:text-indigo-800",
  },
  secondary: {
    solid: "disabled:bg-gray-300 dark:disabled:bg-gray-800 dark:disabled:text-gray-500",
    outline:
      "disabled:border-gray-200 disabled:text-gray-300 dark:disabled:border-gray-700 dark:disabled:text-gray-600",
    ghost: "disabled:text-gray-300 dark:disabled:text-gray-600",
  },
  success: {
    solid: "disabled:bg-emerald-300 dark:disabled:bg-emerald-950 dark:disabled:text-emerald-600",
    outline:
      "disabled:border-emerald-200 disabled:text-emerald-300 dark:disabled:border-emerald-900 dark:disabled:text-emerald-800 ",
    ghost: "disabled:text-emerald-300 dark:disabled:text-emerald-800 ",
  },
  info: {
    solid: "disabled:bg-sky-300 dark:disabled:bg-sky-950 dark:disabled:text-sky-600",
    outline: "disabled:border-sky-200 disabled:text-sky-300 dark:disabled:border-sky-900 dark:disabled:text-sky-800",
    ghost: "disabled:text-sky-300 dark:disabled:text-sky-800 ",
  },
  warning: {
    solid: "disabled:bg-amber-200 dark:disabled:bg-amber-950 dark:disabled:text-amber-700",
    outline:
      "disabled:border-amber-200 disabled:text-amber-300 dark:disabled:border-amber-900 dark:disabled:text-amber-800",
    ghost: "disabled:text-amber-300 dark:disabled:text-amber-800",
  },
  help: {
    solid: "disabled:bg-violet-300 dark:disabled:bg-violet-950 dark:disabled:text-violet-600",
    outline:
      "disabled:border-violet-200 disabled:text-violet-300 dark:disabled:border-violet-900 dark:disabled:text-violet-800",
    ghost: "disabled:text-violet-300 dark:disabled:text-violet-800",
  },
  danger: {
    solid: "disabled:bg-red-300 dark:disabled:bg-red-950 dark:disabled:text-red-600 ",
    outline: "disabled:border-red-200 disabled:text-red-300 dark:disabled:border-red-900 dark:disabled:text-red-800",
    ghost: "disabled:text-red-300 dark:disabled:text-red-800",
  },
};

export const linkDisabledClasses: Record<ButtonSeverity, Record<ButtonVariant, string>> = {
  primary: {
    solid: "aria-disabled:bg-indigo-300 dark:aria-disabled:bg-indigo-950 dark:aria-disabled:text-indigo-600",
    outline:
      "aria-disabled:border-indigo-200 aria-disabled:text-indigo-300 dark:aria-disabled:border-indigo-900 dark:aria-disabled:text-indigo-800",
    ghost: "aria-disabled:text-indigo-300 dark:aria-disabled:text-indigo-800",
  },
  secondary: {
    solid: "aria-disabled:bg-gray-300 dark:aria-disabled:bg-gray-800 dark:aria-disabled:text-gray-500",
    outline:
      "aria-disabled:border-gray-200 aria-disabled:text-gray-300 dark:aria-disabled:border-gray-700 dark:aria-disabled:text-gray-600",
    ghost: "aria-disabled:text-gray-300 dark:aria-disabled:text-gray-600",
  },
  success: {
    solid: "aria-disabled:bg-emerald-300 dark:aria-disabled:bg-emerald-950 dark:aria-disabled:text-emerald-600",
    outline:
      "aria-disabled:border-emerald-200 aria-disabled:text-emerald-300 dark:aria-disabled:border-emerald-900 dark:aria-disabled:text-emerald-800 ",
    ghost: "aria-disabled:text-emerald-300 dark:aria-disabled:text-emerald-800 ",
  },
  info: {
    solid: "aria-disabled:bg-sky-300 dark:aria-disabled:bg-sky-950 dark:aria-disabled:text-sky-600",
    outline:
      "aria-disabled:border-sky-200 aria-disabled:text-sky-300 dark:aria-disabled:border-sky-900 dark:aria-disabled:text-sky-800",
    ghost: "aria-disabled:text-sky-300 dark:aria-disabled:text-sky-800 ",
  },
  warning: {
    solid: "aria-disabled:bg-amber-200 dark:aria-disabled:bg-amber-950 dark:aria-disabled:text-amber-700",
    outline:
      "aria-disabled:border-amber-200 aria-disabled:text-amber-300 dark:aria-disabled:border-amber-900 dark:aria-disabled:text-amber-800",
    ghost: "aria-disabled:text-amber-300 dark:aria-disabled:text-amber-800",
  },
  help: {
    solid: "aria-disabled:bg-violet-300 dark:aria-disabled:bg-violet-950 dark:aria-disabled:text-violet-600",
    outline:
      "aria-disabled:border-violet-200 aria-disabled:text-violet-300 dark:aria-disabled:border-violet-900 dark:aria-disabled:text-violet-800",
    ghost: "aria-disabled:text-violet-300 dark:aria-disabled:text-violet-800",
  },
  danger: {
    solid: "aria-disabled:bg-red-300 dark:aria-disabled:bg-red-950 dark:aria-disabled:text-red-600 ",
    outline:
      "aria-disabled:border-red-200 aria-disabled:text-red-300 dark:aria-disabled:border-red-900 dark:aria-disabled:text-red-800",
    ghost: "aria-disabled:text-red-300 dark:aria-disabled:text-red-800",
  },
};
