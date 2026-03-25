import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddPageDialogComponent } from './add-page-dialog.component';

describe('AddPageDialogComponent', () => {
  let component: AddPageDialogComponent;
  let fixture: ComponentFixture<AddPageDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddPageDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddPageDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
