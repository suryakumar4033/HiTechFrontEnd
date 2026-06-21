import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="toast-container position-fixed bottom-0 end-0 p-3">
      @for (toast of toastSvc.toasts(); track toast.id) {
        <div class="toast show align-items-center border-0 mb-2"
          [class.text-bg-success]="toast.type === 'success'"
          [class.text-bg-danger]="toast.type === 'error'"
          [class.text-bg-primary]="toast.type === 'info'"
          [class.text-bg-warning]="toast.type === 'warning'">
          <div class="d-flex">
            <div class="toast-body d-flex align-items-center gap-2">
              <i class="bi"
                [class.bi-check-circle-fill]="toast.type === 'success'"
                [class.bi-x-circle-fill]="toast.type === 'error'"
                [class.bi-info-circle-fill]="toast.type === 'info'"
                [class.bi-exclamation-triangle-fill]="toast.type === 'warning'">
              </i>
              {{ toast.message }}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto"
              (click)="toastSvc.dismiss(toast.id)"></button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastComponent {
  toastSvc = inject(ToastService);
}
