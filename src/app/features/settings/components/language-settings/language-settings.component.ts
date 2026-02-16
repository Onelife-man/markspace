import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings";
import { DropdownListComponent } from "@app/shared/components";
import type { Language } from "@app/types/settings";

@Component({
  selector: "app-language-settings",
  imports: [DropdownListComponent],
  templateUrl: "./language-settings.component.html",
  styleUrl: "./language-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSettingsComponent {
  public readonly items: { label: string; value: Language }[] = [
    { label: "English", value: "en" },
    { label: "Українська", value: "uk" },
  ];

  private readonly settingsFacade = inject(SettingsFacadeService);

  public readonly language = toSignal(this.settingsFacade.selectLanguage$);

  public changeLanguage(language: Language): void {
    this.settingsFacade.changeLanguage({ language });
  }
}
