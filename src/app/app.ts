import { Component, HostListener } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
  host: {
    class: "w-full text-base",
  },
})
export class App {
  @HostListener("document:contextmenu", ["$event"])
  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
  }
}
