import { SegmentControlComponent } from "./segment-control.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("SegmentControlComponent", () => {
  let component: SegmentControlComponent;
  let fixture: ComponentFixture<SegmentControlComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SegmentControlComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SegmentControlComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
