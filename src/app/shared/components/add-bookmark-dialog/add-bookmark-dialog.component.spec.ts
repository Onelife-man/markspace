import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddBookmarkDialogComponent } from './add-bookmark-dialog.component';

describe('AddBookmarkDialogComponent', () => {
  let component: AddBookmarkDialogComponent;
  let fixture: ComponentFixture<AddBookmarkDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddBookmarkDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddBookmarkDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
