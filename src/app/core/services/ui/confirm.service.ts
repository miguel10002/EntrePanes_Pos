import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {
  // Estado del modal de confirmación
  public isOpen = signal(false);
  public title = signal('');
  public message = signal('');
  public confirmText = signal('Confirmar');
  public cancelText = signal('Cancelar');

  // Función interna para resolver la promesa
  private resolvePromise!: (value: boolean) => void;

  /**
   * Método global que retorna una Promesa. Pausa la ejecución hasta que el usuario decida.
   */
  public ask(title: string, message: string, btnConfirm = 'Confirmar', btnCancel = 'Cancelar'): Promise<boolean> {
    this.title.set(title);
    this.message.set(message);
    this.confirmText.set(btnConfirm);
    this.cancelText.set(btnCancel);
    this.isOpen.set(true);

    return new Promise((resolve) => {
      this.resolvePromise = resolve;
    });
  }

  // Métodos que llamará el HTML del Modal
  public onConfirm(): void {
    this.isOpen.set(false);
    this.resolvePromise(true);
  }

  public onCancel(): void {
    this.isOpen.set(false);
    this.resolvePromise(false);
  }
}