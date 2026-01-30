import { Route } from "@angular/router";

export const newtabRoutes: Route[] = [
  {
    path: "newtab",
    loadComponent: () => import("./newtab").then(m => m.Newtab),
    children: [],
  },
];
