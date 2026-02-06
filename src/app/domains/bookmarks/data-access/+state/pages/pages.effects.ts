import { PagesActions } from "./pages.actions";
import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { tap } from "rxjs";

@Injectable()
export class PagesEffects {
  private readonly actions$ = inject(Actions);

  loadPagesSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PagesActions.loadPagesSuccess),
        tap(() => console.log("loadPagesSuccess")),
      ),
    {
      dispatch: false,
    },
  );
}
