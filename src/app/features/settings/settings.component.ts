import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { LogoComponent } from "@app/shared/components/logo/logo.component";
import {
  LucideChevronLeft,
  LucideGroup,
  LucideLanguages,
  LucidePaintRoller,
  LucideDynamicIcon,
  LucidePanelTop,
  LucideImport,
} from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-settings",
  imports: [RouterOutlet, ButtonComponent, TranslatePipe, LucideDynamicIcon, LogoComponent],
  templateUrl: "./settings.component.html",
  styleUrl: "./settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  public menuItems = [
    { link: "/newtab", icon: LucideChevronLeft, label: "MENU.BACK" },
    { link: "/settings/language", icon: LucideLanguages, label: "MENU.SETTINGS.LANGUAGE" },
    { link: "/settings/appearance", icon: LucidePaintRoller, label: "MENU.SETTINGS.APPEARANCE" },
    { link: "/settings/pages", icon: LucidePanelTop, label: "MENU.SETTINGS.PAGES" },
    { link: "/settings/groups", icon: LucideGroup, label: "MENU.SETTINGS.GROUPS" },
    { link: "/settings/backup", icon: LucideImport, label: "MENU.SETTINGS.BACKUP" },
  ];
}
