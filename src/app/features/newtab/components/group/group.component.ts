import { BookmarkComponent } from "../bookmark";
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ContextMenuDirective } from "@app/shared/directives";
import { cn } from "@app/utils";
import { LucideChevronDown, LucideEllipsisVertical, LucideFolderClosed } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";
import { switchMap } from "rxjs";

@Component({
  selector: "app-group",
  imports: [
    BookmarkComponent,
    TranslatePipe,
    ContextMenuDirective,
    LucideChevronDown,
    LucideFolderClosed,
    LucideEllipsisVertical,
  ],
  templateUrl: "./group.component.html",
  styleUrl: "./group.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block col-span-full w-full",
  },
})
export class GroupComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksFacade = inject(BookmarksFacade);
  // ==================== Inputs ===================================================
  public readonly groupId = input.required<string>();
  public readonly isSubGroup = input<boolean>();
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly isChildrenLoaded = signal(false);
  // ==================== Computed =================================================
  protected readonly group = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupById$(id))),
  );
  protected readonly childrenCount = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupChildrenCount(id))),
  );
  protected readonly isVisibleTotalBookmarks = computed(() => {
    const group = this.group();
    if (!group) {
      return false;
    }
    const { collapse, isVisibleTotalBookmarks, isVisibleTotalBookmarksOnlyIfCollapse } = group;
    if (isVisibleTotalBookmarks && (!isVisibleTotalBookmarksOnlyIfCollapse || collapse)) {
      return true;
    }
    return false;
  });
  protected readonly groupClasses = computed(() =>
    cn("overflow-hidden rounded-sm bg-white text-primary-600 dark:bg-primary-800 dark:text-primary-300", {
      "shadow-sm": !this.isSubGroup(),
    }),
  );
  protected readonly groupContentClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }
    return cn(
      "grid transition-[grid-template-rows] duration-200 ease-in-out",
      {
        "grid-rows-[0fr]": group.collapse,
        "grid-rows-[1fr]": !group.collapse,
        "pr-1 pb-1": !this.isSubGroup() && this.isChildrenLoaded() && !group.collapse,
      },
      "pl-1",
    );
  });
  protected readonly groupContentInnerClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }
    return cn(
      "overflow-hidden",
      {
        "grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-1": group.bookmarksType === "grid",
        "flex flex-wrap gap-1": group.bookmarksType === "cloud",
      },
      "min-h-0",
    );
  });
  // ==================== Lifecycle ================================================
  constructor() {
    effect(() => {
      const group = this.group();
      if (group && !group.collapse && !this.isChildrenLoaded()) {
        this.isChildrenLoaded.set(true);
      }
    });
  }
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  protected collapseGroup() {
    const group = this.group();
    if (!group) {
      return;
    }
    const newCollapseValue = !group.collapse;
    if (!newCollapseValue && !this.isChildrenLoaded()) {
      this.isChildrenLoaded.set(true);
    }
    this.bookmarksFacade.updateGroup({ groupId: group.id, update: { collapse: newCollapseValue } });
  }
  // ==================== ControlValueAccessor =====================================
}
