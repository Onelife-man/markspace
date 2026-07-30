import { BackupSettingsComponent } from "./backup-settings.component";
import { ComponentFixture, TestBed } from "@angular/core/testing";

describe("BackupSettingsComponent", () => {
  let component: BackupSettingsComponent;
  let fixture: ComponentFixture<BackupSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BackupSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BackupSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });
});
