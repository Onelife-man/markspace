import { BookmarkComponent } from "../bookmark";
import { ChangeDetectionStrategy, Component, computed, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import type { Group } from "@app/types/groups";
import { LucideAngularModule, ChevronRight, FolderClosed, EllipsisVertical } from "lucide-angular";
import { switchMap } from "rxjs";

@Component({
  selector: "app-group",
  imports: [BookmarkComponent, LucideAngularModule],
  templateUrl: "./group.component.html",
  styleUrl: "./group.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupComponent {
  public readonly groupId = input.required<string>();
  public readonly isSubGroup = input<boolean>();

  private readonly bookmarksFacade = inject(BookmarksFacade);
  public readonly icons = {
    FolderClosed,
    ChevronRight,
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
