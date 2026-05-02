import { BookmarksEventsService } from "./bookmarks-events.service";
import { TestBed } from "@angular/core/testing";

describe("BookmarksEventsService", () => {
  let service: BookmarksEventsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookmarksEventsService);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
