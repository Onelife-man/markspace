import { PageNavComponent } from "./page-nav.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("PageNavComponent", () => {
  let component: PageNavComponent;
  let fixture: ComponentFixture<PageNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageNavComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PageNavComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
