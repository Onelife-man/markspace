import type { GroupChild } from "../groups";

export interface SortableGroupChild extends GroupChild {
  index: number;
}

export interface SortableColumnChild {
  id: string;
  index: number;
}
