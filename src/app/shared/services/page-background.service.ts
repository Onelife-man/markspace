import { Injectable, signal } from "@angular/core";
import { db } from "@app/db/page-background.db";
import type { ID } from "@app/types/common.types";
import type {
  BackgroundDraft,
  PageBackground,
  PageBackgroundSettings,
  PageBackgroundView,
} from "@app/types/page-background.types";

@Injectable({
  providedIn: "root",
})
export class PageBackgroundService {
  private readonly urls = new Map<ID, string>();
  public readonly version = signal(0);
  public readonly draft = signal<BackgroundDraft | null>(null);

  public getRow(payload: { pageId: ID }) {
    return db.backgrounds.get(payload.pageId);
  }

  public startDraft(payload: { pageId: ID; settings: PageBackgroundSettings }) {
    const { pageId, settings } = payload;
    this.discardDraft();
    this.draft.set({ pageId, file: null, url: null, settings });
  }

  public patchDraft(payload: { patch: Partial<PageBackgroundSettings> & { file?: File | null } }) {
    const { patch } = payload;
    const d = this.draft();
    if (!d) return;

    let { file, url } = d;
    if (patch.file && patch.file !== d.file) {
      if (url) URL.revokeObjectURL(url);
      file = patch.file;
      url = URL.createObjectURL(patch.file);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { file: _, ...settings } = patch;
    this.draft.set({ ...d, file, url, settings: { ...d.settings, ...settings } });
  }

  public async commitDraft() {
    const d = this.draft();
    if (!d) return;

    if (d.file) {
      await this.set({ pageId: d.pageId, file: d.file, opts: d.settings });
    } else {
      await db.backgrounds.update(d.pageId, d.settings);
      this.version.update(v => v + 1);
    }
    this.discardDraft();
  }

  public discardDraft() {
    const url = this.draft()?.url;
    if (url) URL.revokeObjectURL(url);
    this.draft.set(null);
  }

  public async load(payload: { pageId: ID }): Promise<PageBackgroundView | null> {
    const { pageId } = payload;
    const bg: PageBackground | undefined = await this.getRow({ pageId });
    if (!bg) return null;
    const { blob, blur, dim, fit } = bg;

    const url = URL.createObjectURL(blob);
    this.urls.set(pageId, url);
    return { url, blur, dim, fit };
  }

  public async set(payload: { pageId: ID; file: File; opts?: Partial<PageBackground> }) {
    const { pageId, file, opts } = payload;

    const blob = await this.compress({ file });

    this.revoke({ pageId });
    await db.backgrounds.put({
      pageId,
      blob,
      updatedAt: Date.now(),
      fit: "cover",
      dim: 0.3,
      blur: 0,
      ...opts,
    });
    this.version.update(v => v + 1);
  }

  public async remove(payload: { pageId: ID }) {
    const { pageId } = payload;
    this.revoke({ pageId });
    db.backgrounds.delete(pageId);
    this.version.update(v => v + 1);
  }

  private revoke(payload: { pageId: ID }) {
    const url = this.urls.get(payload.pageId);
    if (url) {
      URL.revokeObjectURL(url);
      this.urls.delete(payload.pageId);
    }
  }

  private async compress(payload: { file: File; maxSide?: number }): Promise<Blob> {
    const { file, maxSide = 2560 } = payload;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.convertToBlob({ type: "image/webp", quality: 0.85 });
  }
}
