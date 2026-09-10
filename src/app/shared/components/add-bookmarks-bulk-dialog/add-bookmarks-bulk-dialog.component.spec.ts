import { AddBookmarksBulkDialogComponent } from "./add-bookmarks-bulk-dialog.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("AddBookmarksBulkDialogComponent", () => {
  let component: AddBookmarksBulkDialogComponent;
  let fixture: ComponentFixture<AddBookmarksBulkDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddBookmarksBulkDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AddBookmarksBulkDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
