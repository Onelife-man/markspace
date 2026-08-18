import { DemoStructureService } from "./demo-structure.service";
import { TestBed } from "@angular/core/testing";

describe("DemoStructureService", () => {
  let service: DemoStructureService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DemoStructureService);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
