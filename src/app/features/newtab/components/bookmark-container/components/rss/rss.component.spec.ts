import { Rss2Component } from "./rss.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("Rss2Component", () => {
  let component: Rss2Component;
  let fixture: ComponentFixture<Rss2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Rss2Component],
    }).compileComponents();

    fixture = TestBed.createComponent(Rss2Component);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
