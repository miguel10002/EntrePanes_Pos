import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { RegistroAuditoria } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  private storage = inject(StorageAdapter);
  private readonly STORAGE_KEY = 'pos_auditoria_global';

  // ESTADO: Todo el registro histórico
  private logsSignal = signal<RegistroAuditoria[]>(this.loadInitialData());

  public readonly historial = this.logsSignal.asReadonly();

  private loadInitialData(): RegistroAuditoria[] {
    const data = this.storage.getItem<RegistroAuditoria[]>(this.STORAGE_KEY);
    if (data && data.length) return data;

    // Registro de ejemplo
    return [
      {
        id: 'sample-log-1',
        usuarioId: 'system',
        usuarioNombre: 'Sistema',
        modulo: 'VENTAS',
        accion: 'CREAR',
        descripcion: 'Registró al nuevo cliente: pepito1231 (DNI: 7078891231)',
        fechaHora: new Date().toISOString()
      }
    ];
  }

  // EL MÉTODO GLOBAL: Este método se llamará desde otros servicios
  public registrarAccion(registro: Omit<RegistroAuditoria, 'id' | 'fechaHora'>): void {
    const nuevoLog: RegistroAuditoria = {
      ...registro,
      id: crypto.randomUUID(),
      fechaHora: new Date().toISOString()
    };

    // Lo insertamos al inicio para que el más reciente salga primero
    this.logsSignal.update(logs => [nuevoLog, ...logs]);
    this.syncStorage();
  }

  // Utilidad para limpiar logs muy antiguos (ej. después de 1 año)
  public purgarLogsAntiguos(mesesAntiguedad: number): void {
    const fechaLimite = new Date();
    fechaLimite.setMonth(fechaLimite.getMonth() - mesesAntiguedad);

    this.logsSignal.update(logs => 
      logs.filter(log => new Date(log.fechaHora) > fechaLimite)
    );
    this.syncStorage();
  }

  private syncStorage(): void {
    this.storage.setItem(this.STORAGE_KEY, this.logsSignal());
  }
}