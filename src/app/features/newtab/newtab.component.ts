import { HeaderComponent } from "./components/header/header.component";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { LogoComponent } from "@app/shared/components/logo/logo.component";

@Component({
  selector: "app-newtab",
  imports: [RouterOutlet, HeaderComponent, LogoComponent],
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
