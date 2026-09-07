import { ToastContainerComponent } from "./shared/components/toast-container/toast-container.component";
import { ChangeDetectionStrategy, Component, HostListener } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, ToastContainerComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "w-full text-base",
  },
})
export class App {
  @HostListener("document:contextmenu", ["$event"])
  protected onContextMenu(event: MouseEvent): void {
    const isEditableElement = (event.target as HTMLElement).closest("input, textarea, [contenteditable='true']");
    if (isEditableElement) return;
    event.preventDefault();
  }
}
