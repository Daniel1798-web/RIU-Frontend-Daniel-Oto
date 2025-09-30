import { Injectable, inject } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SpinnerComponent } from '../../../shared/components/spinner/spinner.component';

@Injectable({
  providedIn: 'root',
})
export class SpinnerService {
  private dialog = inject(MatDialog);
  private spinnerRef: MatDialogRef<SpinnerComponent> | null = null;

  show() {
    if (!this.spinnerRef) {
      this.spinnerRef = this.dialog.open(SpinnerComponent, {
        panelClass: 'transparent-dialog',
        disableClose: true,
      });
    }
  }

  hide() {
    if (this.spinnerRef) {
      this.spinnerRef.close();
      this.spinnerRef = null;
    }
  }
}
