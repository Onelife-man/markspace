import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { PagesEffects } from './pages.effects';

describe('PagesEffects', () => {
  let actions$: Observable<any>;
  let effects: PagesEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PagesEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(PagesEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
