import { PageBackgroundService } from "./page-background.service";
import { TestBed } from "@angular/core/testing";

describe("PageBackgroundService", () => {
  let service: PageBackgroundService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PageBackgroundService);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
