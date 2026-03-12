import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  imports: [RouterOutlet],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
  host: {
    class: "w-full text-base",
    "(contextmenu)": "onContextMenu($event)",
  },
})
export class App {
  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
