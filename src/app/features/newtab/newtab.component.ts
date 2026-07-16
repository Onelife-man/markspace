import { HeaderComponent } from "./components";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks";

@Component({
  selector: "app-newtab",
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: "./newtab.component.html",
  styleUrl: "./newtab.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "h-dvh flex flex-col overflow-auto" },
})
export class NewtabComponent {
  private readonly bookmarksFacade = inject(BookmarksFacadeService);

  constructor() {
    this.bookmarksFacade.initWholeStore();
  }
}
