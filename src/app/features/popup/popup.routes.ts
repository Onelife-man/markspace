import { type Route } from "@angular/router";

export const popupRoutes: Route[] = [
  {
    path: "",
    loadComponent: () => import("./popup.component").then(c => c.PopupComponent),
  },
];
