import { ChangeDetectionStrategy, Component, computed, inject, input, resource } from "@angular/core";
import { DEFAULT_FALLBACK_ICON } from "@app/constants/favicon.constants";
import { FaviconService } from "@app/core/services/favicon.service";
import type { IconSize } from "@app/types/groups.types";

@Component({
  selector: "app-favicon",
  imports: [],
  templateUrl: "./favicon.component.html",
  styleUrl: "./favicon.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "shrink-0",
  },
})
export class FaviconComponent {
  private faviconService = inject(FaviconService);

  public url = input.required<string>();
  public size = input.required<IconSize>();
  public alt = input<string>("Favicon");

  protected faviconResource = resource({
    params: () => ({ url: this.url(), size: this.size() }),
    loader: ({ params }) => this.faviconService.getFavicon({ url: params.url, options: { size: params.size } }),
    defaultValue: DEFAULT_FALLBACK_ICON,
  });

  protected faviconSrc = computed(() => this.faviconResource.value());
}
