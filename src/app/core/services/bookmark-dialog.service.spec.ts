import { TestBed } from '@angular/core/testing';

import { BookmarkDialogService } from './bookmark-dialog.service';

describe('BookmarkDialogService', () => {
  let service: BookmarkDialogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookmarkDialogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
