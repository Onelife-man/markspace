import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { BookmarksFacade } from "@app/domains/bookmarks";

@Component({
  selector: "app-navigation",
  imports: [RouterLink, RouterLinkActive],
  templateUrl: "./navigation.component.html",
  styleUrl: "./navigation.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationComponent {
  private readonly bookmarksFacade = inject(BookmarksFacade);

  public pages = toSignal(this.bookmarksFacade.pages$, { initialValue: [] });

  public addPage() {
    console.log("add page");
  }
}
