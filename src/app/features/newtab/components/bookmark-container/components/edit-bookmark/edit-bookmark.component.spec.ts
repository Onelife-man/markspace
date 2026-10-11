import { EditBookmarkComponent } from "./edit-bookmark.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("EditBookmarkComponent", () => {
  let component: EditBookmarkComponent;
  let fixture: ComponentFixture<EditBookmarkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditBookmarkComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditBookmarkComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
