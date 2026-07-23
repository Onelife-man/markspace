import type { LucideIcon } from "@lucide/angular";

export interface SegmentControlOption {
  label?: string;
  icon?: LucideIcon;
  value: string;
  disabled?: boolean;
}

export type SegmentControlSize = "small" | "medium" | "large";
