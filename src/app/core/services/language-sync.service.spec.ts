import { TestBed } from '@angular/core/testing';

import { LanguageSyncService } from './language-sync.service';

describe('LanguageSyncService', () => {
  let service: LanguageSyncService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageSyncService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
