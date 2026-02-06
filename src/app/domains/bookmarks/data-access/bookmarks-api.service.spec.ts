import { TestBed } from '@angular/core/testing';

import { BookmarksApiService } from './bookmarks-api.service';

describe('BookmarksApiService', () => {
  let service: BookmarksApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookmarksApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
