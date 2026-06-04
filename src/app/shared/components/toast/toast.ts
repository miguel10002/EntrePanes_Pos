import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../../core/services/ui/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.html'
})
export class ToastComponent {
  public toastService = inject(ToastService);

  // Utilidad visual para los colores y los íconos de Tailwind
  getToastClasses(type: ToastType): string {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-400 text-green-800';
      case 'error': return 'bg-red-50 border-red-400 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-400 text-yellow-800';
      case 'info': return 'bg-blue-50 border-blue-400 text-blue-800';
    }
  }
}