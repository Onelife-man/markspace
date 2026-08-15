import { RssParser2Service } from "./rss-parser-2.service";
import { TestBed } from "@angular/core/testing";

describe("RssParser2Service", () => {
  let service: RssParser2Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RssParser2Service);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
