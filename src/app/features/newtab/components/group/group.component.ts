import { BookmarkComponent } from "../bookmark";
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ContextMenuDirective } from "@app/shared/directives";
import { cn } from "@app/utils";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, FolderClosed, EllipsisVertical, ChevronDown } from "lucide-angular";
import { switchMap } from "rxjs";

@Component({
  selector: "app-group",
  imports: [BookmarkComponent, LucideAngularModule, TranslatePipe, ContextMenuDirective],
  templateUrl: "./group.component.html",
  styleUrl: "./group.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block col-span-full w-full",
  },
})
export class GroupComponent {
  public readonly groupId = input.required<string>();
  public readonly isSubGroup = input<boolean>();

  private readonly bookmarksFacade = inject(BookmarksFacade);
  public readonly icons = {
    FolderClosed,
    ChevronDown,
    EllipsisVertical,
  };

  public readonly isChildrenLoaded = signal(false);

  public readonly group = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupById$(id))),
  );
  public readonly childrenCount = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupChildrenCount(id))),
  );

  public readonly isVisibleTotalBookmarks = computed(() => {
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

  public readonly groupClasses = computed(() =>
    cn("overflow-hidden rounded-sm bg-white text-primary-600 dark:bg-primary-800 dark:text-primary-300", {
      "ml-1": this.isSubGroup(),
      "shadow-sm": !this.isSubGroup(),
    }),
  );

  public readonly groupContentClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }
    return cn("grid transition-[grid-template-rows] duration-200 ease-in-out", {
      "grid-rows-[0fr]": group.collapse,
      "grid-rows-[1fr]": !group.collapse,
    });
  });

  public readonly groupContentInnerClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }

    return cn("overflow-hidden", {
      "grid grid-cols-[repeat(auto-fill,minmax(60px,1fr))] gap-1": group.bookmarksType === "grid",
      "flex flex-wrap gap-1": group.bookmarksType === "cloud",
      "pb-1 px-1": !this.isSubGroup() && this.isChildrenLoaded() && !group.collapse,
    });
  });

  constructor() {
    effect(() => {
      const group = this.group();
      if (group && !group.collapse && !this.isChildrenLoaded()) {
        this.isChildrenLoaded.set(true);
      }
    });
  }

  public collapseGroup() {
    const group = this.group();
    if (!group) {
      console.error("Group not found");
      // TODO: виводити помилку на екран
      return;
    }

    const newCollapseValue = !group.collapse;
    if (!newCollapseValue && !this.isChildrenLoaded()) {
      this.isChildrenLoaded.set(true);
    }

    this.bookmarksFacade.updateGroup({ groupId: group.id, update: { collapse: newCollapseValue } });
  }
}
