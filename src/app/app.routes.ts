import { Routes } from "@angular/router";

export const routes: Routes = [
  { path: "newtab", loadChildren: () => import("./features/newtab").then(m => m.newtabRoutes) },
  { path: "**", redirectTo: "newtab" },
];
