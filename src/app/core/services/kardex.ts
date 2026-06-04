import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { MovimientoKardex } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class KardexService {
  private storage = inject(StorageAdapter);
  private readonly STORAGE_KEY = 'pos_kardex';

  // Signal con todos los movimientos
  private movimientosSignal = signal<MovimientoKardex[]>(this.loadInitialData());

  // Lo que expondremos a los componentes (solo lectura)
  public readonly historial = this.movimientosSignal.asReadonly();

  // Ejemplo de un Computed Signal: Obtener solo los movimientos de HOY
  public readonly movimientosHoy = computed(() => {
    const hoy = new Date().toISOString().split('T')[0];
    return this.movimientosSignal().filter(mov => mov.fecha.startsWith(hoy));
  });

  constructor() {}

  private loadInitialData(): MovimientoKardex[] {
    const data = this.storage.getItem<MovimientoKardex[]>(this.STORAGE_KEY);
    return data || [];
  }

  // El método estrella: Registrar algo que pasó
  public registrarMovimiento(movimiento: Omit<MovimientoKardex, 'id' | 'fecha'>): void {
    const nuevoMovimiento: MovimientoKardex = {
      ...movimiento,
      id: crypto.randomUUID(), // Autogeneramos ID
      fecha: new Date().toISOString() // Estampamos la fecha y hora exacta actual
    };

    // Agregamos al inicio del arreglo para que los más recientes salgan primero
    this.movimientosSignal.update(movs => [nuevoMovimiento, ...movs]);
    this.syncStorage();
  }

  // Filtrar movimientos por producto (muy útil para la vista)
  public obtenerHistorialPorProducto(productoId: string): MovimientoKardex[] {
    return this.movimientosSignal().filter(mov => mov.productoId === productoId);
  }

  private syncStorage(): void {
    this.storage.setItem(this.STORAGE_KEY, this.movimientosSignal());
  }
}