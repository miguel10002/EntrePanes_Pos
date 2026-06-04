import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { SesionCaja, MovimientoCaja, TipoMovimientoCaja } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class CashService {
  private storage = inject(StorageAdapter);
  private readonly STORAGE_KEY = 'pos_sesiones_caja';

  // 1. EL ESTADO: Historial completo de todas las sesiones de caja
  private sesionesSignal = signal<SesionCaja[]>(this.loadInitialData());

  // 2. COMPUTADOS: Obtenemos automáticamente la sesión que está abierta (si la hay)
  public readonly sesionActiva = computed(() => {
    return this.sesionesSignal().find(s => s.estado === 'ABIERTA') || null;
  });

  // Historial de solo lectura para los reportes
  public readonly historialSesiones = this.sesionesSignal.asReadonly();

  private loadInitialData(): SesionCaja[] {
    const data = this.storage.getItem<SesionCaja[]>(this.STORAGE_KEY);
    return data || [];
  }

  // ACCIÓN: Abrir la caja al inicio del día
  public abrirCaja(montoInicial: number, usuarioId: string): void {
    if (this.sesionActiva()) {
      throw new Error('Ya existe una caja abierta. Ciérrala antes de abrir una nueva.');
    }

    const nuevaSesion: SesionCaja = {
      id: crypto.randomUUID(),
      fechaApertura: new Date().toISOString(),
      montoInicial: montoInicial,
      ingresosTotales: 0,
      egresosTotales: 0,
      montoCalculado: montoInicial,
      estado: 'ABIERTA',
      usuarioId: usuarioId,
      movimientos: [{
        id: crypto.randomUUID(),
        tipo: 'APERTURA',
        monto: montoInicial,
        descripcion: 'Apertura de caja base',
        fecha: new Date().toISOString()
      }]
    };

    this.sesionesSignal.update(sesiones => [nuevaSesion, ...sesiones]);
    this.syncStorage();
  }

  // ACCIÓN: Registrar entradas o salidas de dinero
  public registrarMovimiento(tipo: TipoMovimientoCaja, monto: number, descripcion: string): void {
    const sesion = this.sesionActiva();
    if (!sesion) throw new Error('No hay una caja abierta para registrar movimientos.');

    const nuevoMovimiento: MovimientoCaja = {
      id: crypto.randomUUID(),
      tipo,
      monto,
      descripcion,
      fecha: new Date().toISOString()
    };

    this.sesionesSignal.update(sesiones => 
      sesiones.map(s => {
        if (s.id === sesion.id) {
          const ingresosExtras = (tipo === 'VENTA' || tipo === 'INGRESO_MANUAL') ? monto : 0;
          const egresosExtras = (tipo === 'EGRESO_MANUAL') ? monto : 0;
          
          return {
            ...s,
            ingresosTotales: s.ingresosTotales + ingresosExtras,
            egresosTotales: s.egresosTotales + egresosExtras,
            montoCalculado: s.montoCalculado + ingresosExtras - egresosExtras,
            movimientos: [nuevoMovimiento, ...s.movimientos] // Más reciente primero
          };
        }
        return s;
      })
    );
    this.syncStorage();
  }

  // ACCIÓN: Cerrar la caja (Arqueo) al final del día
  public cerrarCaja(montoFisicoContado: number): void {
    const sesion = this.sesionActiva();
    if (!sesion) throw new Error('No hay una caja abierta para cerrar.');

    this.registrarMovimiento('CIERRE', 0, 'Cierre de sesión de caja');

    this.sesionesSignal.update(sesiones => 
      sesiones.map(s => {
        if (s.id === sesion.id) {
          return {
            ...s,
            estado: 'CERRADA',
            fechaCierre: new Date().toISOString(),
            montoRealArqueo: montoFisicoContado,
            diferencia: montoFisicoContado - s.montoCalculado
          };
        }
        return s;
      })
    );
    this.syncStorage();
  }

  private syncStorage(): void {
    this.storage.setItem(this.STORAGE_KEY, this.sesionesSignal());
  }
}