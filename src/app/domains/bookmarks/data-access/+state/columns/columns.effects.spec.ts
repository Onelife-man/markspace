import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { ColumnsEffects } from './columns.effects';

describe('ColumnsEffects', () => {
  let actions$: Observable<any>;
  let effects: ColumnsEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ColumnsEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(ColumnsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
