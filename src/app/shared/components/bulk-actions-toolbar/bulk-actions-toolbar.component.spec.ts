import { BulkActionsToolbarComponent } from "./bulk-actions-toolbar.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("BulkActionsToolbarComponent", () => {
  let component: BulkActionsToolbarComponent;
  let fixture: ComponentFixture<BulkActionsToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BulkActionsToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkActionsToolbarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
