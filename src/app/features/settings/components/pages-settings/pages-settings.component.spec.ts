import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PagesSettingsComponent } from './pages-settings.component';

describe('PagesSettingsComponent', () => {
  let component: PagesSettingsComponent;
  let fixture: ComponentFixture<PagesSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PagesSettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PagesSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
