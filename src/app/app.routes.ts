import { type Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "newtab",
    loadChildren: () => import("./features/newtab").then(m => m.newtabRoutes),
  },
  {
    path: "popup",
    loadChildren: () => import("./features/popup").then(m => m.popupRoutes),
  },
  {
    path: "settings",
    loadChildren: () => import("./features/settings").then(m => m.settingsRoutes),
  },
  { path: "", redirectTo: "/newtab", pathMatch: "full" },
];
