import { inject, Injectable } from "@angular/core";
import { Actions } from "@ngrx/effects";
import { tap } from "rxjs/operators";

@Injectable()
export class LoggingEffects {
  private readonly actions$ = inject(Actions);
  constructor() {
    this.actions$.pipe(tap(action => console.log("🔹 ACTION:", action.type, action))).subscribe();
  }
}
