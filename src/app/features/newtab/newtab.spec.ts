import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Newtab } from './newtab';

describe('Newtab', () => {
  let component: Newtab;
  let fixture: ComponentFixture<Newtab>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Newtab]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Newtab);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
