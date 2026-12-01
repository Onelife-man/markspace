import type { ID } from "./common.types";

export type BackgroundFit = "cover" | "contain";

export interface PageBackground {
  pageId: ID;
  blob: Blob;
  updatedAt: number;
  fit: BackgroundFit;
  dim: number; // 0..1
  blur: number; // px
}

export type PageBackgroundSettings = Pick<PageBackground, "fit" | "dim" | "blur">;

export interface PageBackgroundView extends PageBackgroundSettings {
  url: string;
}

export interface BackgroundDraft {
  pageId: ID;
  file: File | null;
  url: string | null;
  settings: PageBackgroundSettings;
}
