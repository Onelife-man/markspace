import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RenamePageDialogComponent } from './rename-page-dialog.component';

describe('RenamePageDialogComponent', () => {
  let component: RenamePageDialogComponent;
  let fixture: ComponentFixture<RenamePageDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RenamePageDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RenamePageDialogComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
