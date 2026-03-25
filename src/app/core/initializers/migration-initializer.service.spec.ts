import { TestBed } from '@angular/core/testing';

import { MigrationInitializerService } from './migration-initializer.service';

describe('MigrationInitializerService', () => {
  let service: MigrationInitializerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MigrationInitializerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
