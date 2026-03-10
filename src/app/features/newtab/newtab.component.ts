import { NavigationComponent } from "../navigation";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { BookmarksFacade } from "@app/domains/bookmarks";

@Component({
  selector: "app-newtab",
  imports: [NavigationComponent, RouterOutlet],
  templateUrl: "./newtab.component.html",
  styleUrl: "./newtab.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "h-full flex flex-col" },
})
export class NewtabComponent {
  private readonly bookmarksFacade = inject(BookmarksFacade);

  constructor() {
    this.bookmarksFacade.initWholeStore();
  }
}
