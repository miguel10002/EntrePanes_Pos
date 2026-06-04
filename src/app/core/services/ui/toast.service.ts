import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  // Nuestro estado global de notificaciones activas
  private toastsSignal = signal<Toast[]>([]);
  public readonly toasts = this.toastsSignal.asReadonly();

  // Métodos rápidos para cada tipo de mensaje
  public success(message: string): void { this.show(message, 'success'); }
  public error(message: string): void { this.show(message, 'error'); }
  public warning(message: string): void { this.show(message, 'warning'); }
  public info(message: string): void { this.show(message, 'info'); }

  private show(message: string, type: ToastType): void {
    const newToast: Toast = { id: crypto.randomUUID(), message, type };
    
    // Agregamos la notificación
    this.toastsSignal.update(current => [...current, newToast]);

    // La eliminamos automáticamente después de 3.5 segundos
    setTimeout(() => {
      this.remove(newToast.id);
    }, 3500);
  }

  public remove(id: string): void {
    this.toastsSignal.update(current => current.filter(t => t.id !== id));
  }
}