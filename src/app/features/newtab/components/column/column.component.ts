import { GroupComponent } from "../group";
import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ButtonComponent } from "@app/shared/components";
import { ContextMenuDirective } from "@app/shared/directives";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucidePlus } from "lucide-angular";
import { switchMap } from "rxjs";

@Component({
  selector: "app-column",
  imports: [GroupComponent, ButtonComponent, LucideAngularModule, TranslatePipe, ContextMenuDirective],
  templateUrl: "./column.component.html",
  styleUrl: "./column.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColumnComponent {
  private readonly bookmarksFacade = inject(BookmarksFacade);
  public readonly columnId = input.required<string>();
  protected icons = { plus: LucidePlus };
  public readonly column = toSignal(
    toObservable(this.columnId).pipe(switchMap(id => this.bookmarksFacade.columnById$(id))),
  );
}
