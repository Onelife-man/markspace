import { GroupsActions } from "./groups.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { exhaustMap, of, tap, from, catchError, map } from "rxjs";

@Injectable()
export class GroupsEffects {
  private readonly actions$ = inject(Actions);
  private readonly storageService = inject(StorageService);

  updateGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.updateGroup),
      exhaustMap(action =>
        from(
          this.storageService.updateGroupOverride({
            groupId: action.groupId,
            settings: action.update,
          }),
        ).pipe(
          map(() => GroupsActions.updateGroupSuccess({ group: { id: action.groupId, changes: action.update } })),
          catchError(err => of(GroupsActions.updateGroupFailure({ error: err.message }))),
        ),
      ),
    ),
  );

  updateGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GroupsActions.updateGroupSuccess),
        tap(data => console.log("updateGroupSuccess", data)),
      ),
    {
      dispatch: false,
    },
  );
}
