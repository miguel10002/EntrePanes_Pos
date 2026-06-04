import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { Merma } from '../../models';
import { InventoryService } from './inventory';
import { KardexService } from './kardex';

@Injectable({
  providedIn: 'root'
})
export class WasteService {
  private storage = inject(StorageAdapter);
  private inventoryService = inject(InventoryService);
  private kardexService = inject(KardexService);

  private readonly STORAGE_KEY = 'pos_mermas';

  // ESTADO: Historial de mermas registradas
  private mermasSignal = signal<Merma[]>(this.loadInitialData());

  public readonly historialMermas = this.mermasSignal.asReadonly();

  // KPI: Total de items perdidos hoy (útil para el Dashboard)
  public readonly mermasHoy = computed(() => {
    const hoy = new Date().toISOString().split('T')[0];
    return this.mermasSignal().filter(m => m.fecha.startsWith(hoy));
  });

  private loadInitialData(): Merma[] {
    const data = this.storage.getItem<Merma[]>(this.STORAGE_KEY);
    return data || [];
  }

  // ACCIÓN PRINCIPAL: Registrar una pérdida
  public registrarMerma(nuevaMerma: Omit<Merma, 'id' | 'fecha'>): void {
    const merma: Merma = {
      ...nuevaMerma,
      id: crypto.randomUUID(),
      fecha: new Date().toISOString()
    };

    // 1. Guardamos el registro de la merma
    this.mermasSignal.update(mermas => [merma, ...mermas]);
    this.storage.setItem(this.STORAGE_KEY, this.mermasSignal());

    // Obtenemos stock anterior para el Kardex
    const item = this.inventoryService.inventario().find(i => i.id === merma.inventarioItemId);
    const stockAnterior = item ? item.stockActual : 0;
    
    // Ojo aquí: Si descontamos, restamos. No importa si queda en negativo por error humano.
    const stockNuevo = stockAnterior - merma.cantidad; 

    // 2. Descontamos del Inventario (enviamos la cantidad en NEGATIVO)
    this.inventoryService.modificarStock(merma.inventarioItemId, -merma.cantidad);

    // 3. Registramos en el Kardex
    this.kardexService.registrarMovimiento({
      productoId: merma.inventarioItemId,
      productoNombre: merma.nombreItem,
      tipo: 'MERMA',
      cantidad: merma.cantidad,
      stockAnterior: stockAnterior,
      stockNuevo: stockNuevo,
      usuarioId: merma.usuarioId,
      motivo: `[${merma.tipo}] ${merma.motivo}`
    });
  }
}