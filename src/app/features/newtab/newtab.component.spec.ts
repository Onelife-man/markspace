import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewtabComponent } from './newtab.component';

describe('NewtabComponent', () => {
  let component: NewtabComponent;
  let fixture: ComponentFixture<NewtabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewtabComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewtabComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
