import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable } from 'rxjs';

import { BookmarksDomainEffects } from './bookmarks-domain.effects';

describe('BookmarksDomainEffects', () => {
  let actions$: Observable<any>;
  let effects: BookmarksDomainEffects;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        BookmarksDomainEffects,
        provideMockActions(() => actions$)
      ]
    });

    effects = TestBed.inject(BookmarksDomainEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });
});
