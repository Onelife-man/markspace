import { TitleCasePipe } from "@angular/common";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { SettingsFacadeService } from "@app/domains/settings";
import type { Theme } from "@app/types/settings";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-appearance-settings",
  imports: [TranslatePipe, TitleCasePipe],
  templateUrl: "./appearance-settings.component.html",
  styleUrl: "./appearance-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppearanceSettingsComponent {
  private readonly settingsFacade = inject(SettingsFacadeService);

  public readonly theme = toSignal(this.settingsFacade.selectTheme$, { initialValue: "auto" });

  public onThemeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    const theme = target.value as Theme;
    this.settingsFacade.changeTheme({ theme });
  }
}
