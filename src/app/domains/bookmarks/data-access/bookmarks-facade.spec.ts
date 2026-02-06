import { TestBed } from '@angular/core/testing';

import { BookmarksFacade } from './bookmarks-facade';

describe('BookmarksFacade', () => {
  let service: BookmarksFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookmarksFacade);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
