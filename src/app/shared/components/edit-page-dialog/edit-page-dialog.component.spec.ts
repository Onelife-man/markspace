import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditPageDialogComponent } from './edit-page-dialog.component';

describe('EditPageDialogComponent', () => {
  let component: EditPageDialogComponent;
  let fixture: ComponentFixture<EditPageDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditPageDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditPageDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
