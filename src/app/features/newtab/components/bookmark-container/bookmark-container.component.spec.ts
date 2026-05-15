import { BookmarkContainerComponent } from "./bookmark-container.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("BookmarkContainerComponent", () => {
  let component: BookmarkContainerComponent;
  let fixture: ComponentFixture<BookmarkContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BookmarkContainerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookmarkContainerComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
