import { BookmarkSearchComponent } from "./bookmark-search.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("BookmarkSearchComponent", () => {
  let component: BookmarkSearchComponent;
  let fixture: ComponentFixture<BookmarkSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookmarkSearchComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookmarkSearchComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
