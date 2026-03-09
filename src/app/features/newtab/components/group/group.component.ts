import { BookmarkComponent } from "../bookmark";
import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import type { Group } from "@app/types/groups";
import { cn } from "@app/utils";
import { LucideAngularModule, FolderClosed, EllipsisVertical, ChevronDown } from "lucide-angular";
import { switchMap } from "rxjs";

@Component({
  selector: "app-group",
  imports: [BookmarkComponent, LucideAngularModule],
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

  public readonly group = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupById$(id))),
  );

  public isVisibleTotalBookmarks = computed(() => {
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
    cn("overflow-hidden rounded-sm bg-white text-gray-600 dark:bg-gray-800 dark:text-gray-300", {
      "ml-1": this.isSubGroup(),
      "pb-1 px-1": !this.isSubGroup(),
    }),
  );

  public readonly groupContentClasses = computed(() => {
    const group = this.group();
    if (!group) {
      return "";
    }
    return cn("grid transition", {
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
      "flex flex-wrap gap-1 pb-1 px-1": group.bookmarksType === "cloud",
    });
  });

  public collapseGroup() {
    const group = this.group();
    if (!group) {
      console.error("Group not found");
      // TODO: виводити помилку на екран
      return;
    }

    const groupId = group.id;
    const update: Partial<Group> = {
      collapse: !group.collapse,
    };

    this.bookmarksFacade.updateGroup({ groupId, update });
  }
}
