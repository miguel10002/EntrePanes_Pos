import { Component, inject } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common'; 
import { PurchaseService } from '../../../../core/services/purchase';
import { InventoryService } from '../../../../core/services/inventory';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [DatePipe, CurrencyPipe],
  templateUrl: './compras.html'
})
export default class ComprasComponent {
  public purchaseService = inject(PurchaseService);
  public inventoryService = inject(InventoryService); // Para simular compras

  // MÉTODO DE PRUEBA: Como aún no hacemos un formulario complejo de carrito de compras, 
  // haremos un botón que simule una compra rápida para probar la integración.
  simularCompraRapida() {
    const productos = this.inventoryService.inventario();
    if (productos.length === 0) {
      alert('Primero debes crear al menos un producto en el Inventario.');
      return;
    }

    // Tomamos el primer producto del inventario para simular
    const prod = productos[0];
    const cantidadComprada = 50;

    this.purchaseService.registrarCompra({
      proveedorId: 'prov-001',
      proveedorNombre: 'Distribuidora Panes Sur S.A.',
      usuarioId: 'admin-01',
      total: cantidadComprada * prod.precioVenta * 0.5, // Simulamos un precio de costo menor al de venta
      detalles: [
        {
          productoId: prod.id,
          productoNombre: prod.nombre,
          cantidad: cantidadComprada,
          precioUnitario: prod.precioVenta * 0.5,
          subtotal: cantidadComprada * prod.precioVenta * 0.5
        }
      ]
    });
    
    alert(`¡Compra registrada con éxito! Revisa tu Inventario y el Kardex para ver los ${cantidadComprada} nuevos items agregados automáticamente.`);
  }
}