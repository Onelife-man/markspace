import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucidePlus, LucideSettings } from "lucide-angular";

@Component({
  selector: "app-navigation",
  imports: [RouterLink, RouterLinkActive, LucideAngularModule, TranslatePipe],
  templateUrl: "./navigation.component.html",
  styleUrl: "./navigation.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block p-0.5",
  },
})
export class NavigationComponent {
  private readonly bookmarksFacade = inject(BookmarksFacade);
  public readonly icons = {
    LucidePlus,
    LucideSettings,
  };

  public pages = toSignal(this.bookmarksFacade.pages$, { initialValue: [] });

  public addPage() {
    console.log("add page");
  }
}
