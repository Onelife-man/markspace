import { GroupComponent } from "../group";
import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { switchMap } from "rxjs";

@Component({
  selector: "app-column",
  imports: [GroupComponent],
  templateUrl: "./column.component.html",
  styleUrl: "./column.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColumnComponent {
  public readonly columnId = input.required<string>();
  private readonly bookmarksFacade = inject(BookmarksFacade);

  public readonly column = toSignal(
    toObservable(this.columnId).pipe(switchMap(id => this.bookmarksFacade.columnById$(id))),
  );
}
