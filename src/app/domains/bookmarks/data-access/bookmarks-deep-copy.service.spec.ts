import { BookmarksDeepCopyService } from "./bookmarks-deep-copy.service";
import { TestBed } from "@angular/core/testing";

describe("BookmarksDeepCopyService", () => {
  let service: BookmarksDeepCopyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BookmarksDeepCopyService);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
