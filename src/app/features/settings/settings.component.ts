import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import {
  LucideAngularModule,
  LucideChevronLeft,
  // LucideGroup,
  LucideLanguages,
  LucidePaintRoller,
  // LucidePanelTop,
  // LucideType,
} from "lucide-angular";

@Component({
  selector: "app-settings",
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, TranslatePipe],
  templateUrl: "./settings.component.html",
  styleUrl: "./settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  public readonly icons = {
    LucideChevronLeft,
    LucideLanguages,
    LucidePaintRoller,
    // LucideType,
    // LucidePanelTop,
    // LucideGroup,
  };

  public menuItems = [
    { link: "/newtab", icon: this.icons.LucideChevronLeft, label: "MENU.BACK" },
    { link: "/settings/language", icon: this.icons.LucideLanguages, label: "MENU.SETTINGS.LANGUAGE" },
    { link: "/settings/appearance", icon: this.icons.LucidePaintRoller, label: "MENU.SETTINGS.APPEARANCE" },
    // { link: "/settings/fonts", icon: this.icons.LucideType, label: "MENU.SETTINGS.FONTS" },
    // { link: "/settings/pages", icon: this.icons.LucidePanelTop, label: "MENU.SETTINGS.PAGES" },
    // { link: "/settings/groups", icon: this.icons.LucideGroup, label: "MENU.SETTINGS.GROUPS" },
  ];
}
