import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { Compra } from '../../models';
import { InventoryService } from './inventory';
import { KardexService } from './kardex';

@Injectable({
  providedIn: 'root'
})
export class PurchaseService {
  private storage = inject(StorageAdapter);
  
  // INYECCIÓN DE DEPENDENCIAS: Aquí traemos a nuestros otros servicios
  private inventoryService = inject(InventoryService);
  private kardexService = inject(KardexService);

  private readonly STORAGE_KEY = 'pos_compras';

  private comprasSignal = signal<Compra[]>(this.loadInitialData());
  public readonly historialCompras = this.comprasSignal.asReadonly();

  // KPI calculado automáticamente: Total gastado en compras
  public readonly totalInvertido = computed(() => {
    return this.comprasSignal()
      .filter(c => c.estado === 'COMPLETADA')
      .reduce((sum, compra) => sum + compra.total, 0);
  });

  private loadInitialData(): Compra[] {
    const data = this.storage.getItem<Compra[]>(this.STORAGE_KEY);
    return data || [];
  }

  // MÉTODO MAESTRO: Registra la compra, actualiza inventario y graba en Kardex
  public registrarCompra(nuevaCompra: Omit<Compra, 'id' | 'fecha' | 'estado'>): void {
    const compra: Compra = {
      ...nuevaCompra,
      id: crypto.randomUUID(),
      fecha: new Date().toISOString(),
      estado: 'COMPLETADA'
    };

    // 1. Guardamos la compra en nuestro historial
    this.comprasSignal.update(compras => [compra, ...compras]);
    this.storage.setItem(this.STORAGE_KEY, this.comprasSignal());

    // 2. ORQUESTACIÓN: Iteramos sobre los detalles de la compra para afectar otros dominios
    compra.detalles.forEach(detalle => {
      // Obtenemos el stock actual (solo para el registro del kardex)
      const producto = this.inventoryService.inventario().find(p => p.id === detalle.productoId);
      const stockAnterior = producto ? producto.stockActual : 0;
      const stockNuevo = stockAnterior + detalle.cantidad;

      // A) Actualizamos el Inventario (Sumamos stock)
      this.inventoryService.modificarStock(detalle.productoId, detalle.cantidad);

      // B) Registramos el movimiento en el Kardex
      this.kardexService.registrarMovimiento({
        productoId: detalle.productoId,
        productoNombre: detalle.productoNombre,
        tipo: 'COMPRA',
        cantidad: detalle.cantidad,
        stockAnterior: stockAnterior,
        stockNuevo: stockNuevo,
        usuarioId: compra.usuarioId,
        motivo: `Compra a proveedor: ${compra.proveedorNombre} (Ref: ${compra.id.substring(0,8)})`
      });
    });
  }

  // Permite anular una compra en caso de error (Desarrollo futuro avanzado)
  public anularCompra(id: string): void {
    this.comprasSignal.update(compras => 
      compras.map(c => c.id === id ? { ...c, estado: 'ANULADA' } : c)
    );
    this.storage.setItem(this.STORAGE_KEY, this.comprasSignal());
    // Nota Senior: En un sistema real completo, anular una compra debería restar el inventario 
    // y generar un movimiento de kardex tipo "AJUSTE" negativo. 
  }
}