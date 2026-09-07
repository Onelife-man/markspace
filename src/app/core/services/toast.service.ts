import { Injectable, signal } from "@angular/core";
import type { Toast, ToastType } from "@app/types/toast.types";

@Injectable({
  providedIn: "root",
})
export class ToastService {
  private readonly _toasts = signal<Toast[]>([]);
  public readonly toasts = this._toasts.asReadonly();

  private nextId = 0;

  private show(payload: { title?: string; message: string; type?: ToastType; duration?: number }): number {
    const { title, message, type = "info", duration = 4000 } = payload;
    const id = this.nextId++;
    const toast: Toast = { id, title, message, type, duration };

    this._toasts.update(list => [...list, toast]);

    return id;
  }

  /**
   * @description Dismisses the toast with the given id.
   * @param {number} payload.id - The id of the toast to dismiss
   */
  public dismiss(payload: { id: number }): void {
    this._toasts.update(list => list.filter(toast => toast.id !== payload.id));
  }

  /**
   * @description Show a success toast.
   * @param {string} payload.title - The title of the toast (optional).
   * @param {string} payload.message - The message of the toast.
   * @param {number} payload.duration - The duration of the toast in milliseconds (optional) (default: 4000ms).
   */
  public success(payload: { title?: string; message: string; duration?: number }) {
    return this.show({ type: "success", ...payload });
  }

  /**
   * @description Show an info toast.
   * @param {string} payload.title - The title of the toast (optional).
   * @param {string} payload.message - The message of the toast.
   * @param {number} payload.duration - The duration of the toast in milliseconds (optional) (default: 4000ms).
   */
  public info(payload: { title?: string; message: string; duration?: number }) {
    return this.show({ type: "info", ...payload });
  }

  /**
   * @description Show a warning toast.
   * @param {string} payload.title - The title of the toast (optional).
   * @param {string} payload.message - The message of the toast.
   * @param {number} payload.duration - The duration of the toast in milliseconds (optional) (default: 4000ms).
   */
  public warning(payload: { title?: string; message: string; duration?: number }) {
    return this.show({ type: "warning", ...payload });
  }

  /**
   * @description Show a help toast.
   * @param {string} payload.title - The title of the toast (optional).
   * @param {string} payload.message - The message of the toast.
   * @param {number} payload.duration - The duration of the toast in milliseconds (optional) (default: 4000ms).
   */
  public help(payload: { title?: string; message: string; duration?: number }) {
    return this.show({ type: "help", ...payload });
  }

  /**
   * @description Show a danger toast.
   * @param {string} payload.title - The title of the toast (optional).
   * @param {string} payload.message - The message of the toast.
   * @param {number} payload.duration - The duration of the toast in milliseconds (optional) (default: 4000ms).
   */
  public danger(payload: { title?: string; message: string; duration?: number }) {
    return this.show({ type: "danger", ...payload });
  }
}
