import { Injectable, signal, computed, inject } from '@angular/core';
import { StorageAdapter } from '../storage/storage.adapter';
import { Cliente } from '../../models';
import { AuditService } from './audit';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private storage = inject(StorageAdapter);
  private auditService = inject(AuditService); // Usamos nuestro nuevo auditor
  
  private readonly STORAGE_KEY = 'pos_clientes';

  // ESTADO: Lista de todos los clientes
  private clientesSignal = signal<Cliente[]>(this.loadInitialData());

  public readonly catalogoClientes = this.clientesSignal.asReadonly();

  // COMPUTADO: El "Top 5" de clientes que más dinero han gastado (Clientes VIP)
  public readonly clientesFrecuentes = computed(() => {
    return [...this.clientesSignal()]
      .filter(c => c.frecuenciaCompras > 0) // Solo los que han comprado al menos 1 vez
      .sort((a, b) => b.totalGastado - a.totalGastado)
      .slice(0, 5); // Tomamos los 5 mejores
  });

  private loadInitialData(): Cliente[] {
    const data = this.storage.getItem<Cliente[]>(this.STORAGE_KEY);
    if (data && data.length) return data;

    // Datos de ejemplo para que la UI no esté vacía
    return [
      {
        id: 'sample-cl-1',
        dni: '7078891231',
        nombre: 'pepito1231',
        telefono: '901231231',
        correo: 'miguel@gmail.com',
        totalGastado: 0,
        frecuenciaCompras: 0,
        fechaRegistro: new Date().toISOString()
      }
    ];
  }

  // ACCIÓN: Registrar un nuevo cliente
  public agregarCliente(cliente: Omit<Cliente, 'id' | 'totalGastado' | 'frecuenciaCompras' | 'fechaRegistro'>): void {
    const nuevoCliente: Cliente = {
      ...cliente,
      id: crypto.randomUUID(),
      totalGastado: 0,
      frecuenciaCompras: 0,
      fechaRegistro: new Date().toISOString()
    };

    this.clientesSignal.update(clientes => [nuevoCliente, ...clientes]);
    this.syncStorage();

    this.auditService.registrarAccion({
      usuarioId: 'admin-01',
      usuarioNombre: 'Sistema',
      modulo: 'VENTAS',
      accion: 'CREAR',
      descripcion: `Registró al nuevo cliente: ${nuevoCliente.nombre} (DNI: ${nuevoCliente.dni})`
    });
  }

  // ACCIÓN: Actualizar datos de un cliente
  public actualizarCliente(clienteEditado: Cliente): void {
    this.clientesSignal.update(clientes => 
      clientes.map(c => c.id === clienteEditado.id ? clienteEditado : c)
    );
    this.syncStorage();
  }

  // MÉTODO ESTRATÉGICO: Este método será llamado por el Cajero cuando termine de cobrar
  public registrarCompraCliente(clienteId: string, montoVenta: number): void {
    this.clientesSignal.update(clientes => 
      clientes.map(c => {
        if (c.id === clienteId) {
          return {
            ...c,
            totalGastado: c.totalGastado + montoVenta,
            frecuenciaCompras: c.frecuenciaCompras + 1,
            ultimaCompra: new Date().toISOString()
          };
        }
        return c;
      })
    );
    this.syncStorage();
  }

  private syncStorage(): void {
    this.storage.setItem(this.STORAGE_KEY, this.clientesSignal());
  }
}