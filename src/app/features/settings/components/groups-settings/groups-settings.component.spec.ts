import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupsSettingsComponent } from './groups-settings.component';

describe('GroupsSettingsComponent', () => {
  let component: GroupsSettingsComponent;
  let fixture: ComponentFixture<GroupsSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupsSettingsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupsSettingsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
