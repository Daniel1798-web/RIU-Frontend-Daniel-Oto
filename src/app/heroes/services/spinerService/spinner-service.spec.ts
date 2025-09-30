import { TestBed } from '@angular/core/testing';
import { SpinnerService } from './spinner-service';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SpinnerComponent } from '../../../shared/components/spinner/spinner.component';

describe('SpinnerService', () => {
  let service: SpinnerService;
  let matDialogSpy: jasmine.SpyObj<MatDialog>;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<SpinnerComponent>>;

  beforeEach(() => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);
    matDialogSpy = jasmine.createSpyObj('MatDialog', ['open']);
    matDialogSpy.open.and.returnValue(dialogRefSpy);

    TestBed.configureTestingModule({
      providers: [SpinnerService, { provide: MatDialog, useValue: matDialogSpy }],
    });

    service = TestBed.inject(SpinnerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should open spinner if not already open', () => {
    service.show();
    expect(matDialogSpy.open).toHaveBeenCalledWith(SpinnerComponent, {
      panelClass: 'transparent-dialog',
      disableClose: true,
    });
  });

  it('should not open spinner again if already open', () => {
    service.show();
    service.show();
    expect(matDialogSpy.open).toHaveBeenCalledTimes(1);
  });

  it('should close spinner when hide is called', () => {
    service.show();
    service.hide();
    expect(dialogRefSpy.close).toHaveBeenCalled();
  });
});
