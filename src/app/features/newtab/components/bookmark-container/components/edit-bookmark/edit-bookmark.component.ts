import { FaviconComponent } from "../favicon/favicon.component";
import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";
import { CheckboxComponent } from "@app/shared/components/checkbox/checkbox.component";
import type { Bookmark } from "@app/types/bookmarks.types";

@Component({
  selector: "app-edit-bookmark",
  imports: [CheckboxComponent, FaviconComponent],
  templateUrl: "./edit-bookmark.component.html",
  styleUrl: "./edit-bookmark.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditBookmarkComponent {
  public readonly bookmark = input.required<Bookmark>();
  public readonly checked = input<boolean>(false);
  public readonly isParentSelected = input<boolean>(false);

  public readonly changeCheckbox = output<boolean>();
}
