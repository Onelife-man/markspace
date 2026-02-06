import { inject, Injectable } from "@angular/core";
import { Actions } from "@ngrx/effects";

@Injectable()
export class BookmarksEffects {
  private readonly actions$ = inject(Actions);
}
