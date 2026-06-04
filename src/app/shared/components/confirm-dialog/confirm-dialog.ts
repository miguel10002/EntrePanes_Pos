import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../../core/services/ui/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.html'
})
export class ConfirmDialogComponent {
  public confirmService = inject(ConfirmService);
}