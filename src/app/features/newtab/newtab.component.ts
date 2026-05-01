import { NavigationComponent } from "../navigation";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks";

@Component({
  selector: "app-newtab",
  imports: [NavigationComponent, RouterOutlet],
  templateUrl: "./newtab.component.html",
  styleUrl: "./newtab.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "min-h-dvh flex flex-col" },
})
export class NewtabComponent {
  private readonly bookmarksFacade = inject(BookmarksFacadeService);

  constructor() {
    this.bookmarksFacade.initWholeStore();
  }
}
