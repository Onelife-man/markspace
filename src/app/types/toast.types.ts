export type ToastType = "success" | "info" | "warning" | "help" | "danger";

export interface Toast {
  id: number;
  title?: string;
  message: string;
  type: ToastType;
  duration?: number;
}
