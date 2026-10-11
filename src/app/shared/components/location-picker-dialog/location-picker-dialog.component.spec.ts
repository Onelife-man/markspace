import { LocationPickerDialogComponent } from "./location-picker-dialog.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("LocationPickerDialogComponent", () => {
  let component: LocationPickerDialogComponent;
  let fixture: ComponentFixture<LocationPickerDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationPickerDialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationPickerDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
