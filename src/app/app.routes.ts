import { type Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "newtab",
    loadChildren: () => import("./features/newtab/newtab.routes").then(m => m.newtabRoutes),
  },
  {
    path: "popup",
    loadChildren: () => import("./features/popup/popup.routes").then(m => m.popupRoutes),
  },
  {
    path: "settings",
    loadChildren: () => import("./features/settings/settings.routes").then(m => m.settingsRoutes),
  },
  { path: "", redirectTo: "/newtab", pathMatch: "full" },
];
