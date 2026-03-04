import { ChangeDetectionStrategy, Component, inject, input } from "@angular/core";
import { toObservable, toSignal } from "@angular/core/rxjs-interop";
import { FaviconService } from "@app/core/services/favicon.service";
import type { IconSize } from "@app/types/groups";
import { switchMap } from "rxjs";
import { DEFAULT_FALLBACK_ICON } from "src/app/constants";

@Component({
  selector: "app-favicon",
  imports: [],
  templateUrl: "./favicon.component.html",
  styleUrl: "./favicon.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FaviconComponent {
  private faviconService = inject(FaviconService);

  public url = input.required<string>();
  public size = input.required<IconSize>();
  public alt = input<string>("Favicon");
  public customClass = input<string>();

  public faviconSrc = toSignal(
    toObservable(this.url).pipe(
      switchMap(url => this.faviconService.getFavicon({ url, options: { size: this.size() } })),
    ),
    {
      initialValue: DEFAULT_FALLBACK_ICON,
    },
  );
}
