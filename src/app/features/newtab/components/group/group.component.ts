import { BookmarkComponent } from "../bookmark";
import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { Group } from "@app/types/groups";
import { switchMap } from "rxjs";

@Component({
  selector: "app-group",
  imports: [BookmarkComponent],
  templateUrl: "./group.component.html",
  styleUrl: "./group.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupComponent {
  public readonly groupId = input.required<string>();
  public readonly isSubGroup = input<boolean>();

  private readonly bookmarksFacade = inject(BookmarksFacade);

  public readonly group = toSignal(
    toObservable(this.groupId).pipe(switchMap(id => this.bookmarksFacade.groupById$(id))),
  );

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
