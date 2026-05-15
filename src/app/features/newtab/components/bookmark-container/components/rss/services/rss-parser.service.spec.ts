import { RssParserService } from "./rss-parser.service";
import { TestBed } from "@angular/core/testing";

describe("RssParserService", () => {
  let service: RssParserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RssParserService);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
