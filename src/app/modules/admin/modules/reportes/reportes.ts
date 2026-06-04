import { Component, inject } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { ReportService } from '../../../../core/services/report';
import { InventoryService } from '../../../../core/services/inventory';
import { KardexService } from '../../../../core/services/kardex';
import { PurchaseService } from '../../../../core/services/purchase';
import { CashService } from '../../../../core/services/cash';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [DatePipe, CurrencyPipe],
  templateUrl: './reportes.html'
})
export default class ReportesComponent {
  // Inyectamos el motor de reportes
  private reportService = inject(ReportService);
  
  // Inyectamos las fuentes de datos (Nuestros módulos anteriores)
  public inventoryService = inject(InventoryService);
  public kardexService = inject(KardexService);
  public purchaseService = inject(PurchaseService);
  public cashService = inject(CashService);
  today: string | number | Date | undefined;

  // --- EXPORTACIONES A EXCEL (Datos Crudos) ---
  
  descargarInventarioExcel() {
    // Mapeamos los datos para que las columnas en Excel tengan nombres bonitos
    const dataFormateada = this.inventoryService.inventario().map(item => ({
      'ID Producto': item.id,
      'Nombre': item.nombre,
      'Stock Actual': item.stockActual,
      'Stock Mínimo': item.stockMinimo,
      'Estado': item.estado,
      'Precio Venta (S/)': item.precioVenta
    }));
    this.reportService.exportarArrayAExcel(dataFormateada, 'Reporte_Inventario');
  }

  descargarKardexExcel() {
    const dataFormateada = this.kardexService.historial().map(mov => ({
      'Fecha': mov.fecha,
      'Tipo': mov.tipo,
      'Producto': mov.productoNombre,
      'Cantidad': mov.cantidad,
      'Stock Resultante': mov.stockNuevo,
      'Motivo': mov.motivo
    }));
    this.reportService.exportarArrayAExcel(dataFormateada, 'Reporte_Kardex_Auditoria');
  }

  descargarComprasExcel() {
    const dataFormateada = this.purchaseService.historialCompras().map(c => ({
      'Fecha': c.fecha,
      'Proveedor': c.proveedorNombre,
      'Total Pagado (S/)': c.total,
      'Estado': c.estado,
      'N° Items Diferentes': c.detalles.length
    }));
    this.reportService.exportarArrayAExcel(dataFormateada, 'Reporte_Compras');
  }

  // --- EXPORTACIONES A PDF (Reportes Visuales) ---

  descargarResumenGerencialPDF() {
    // Apunta al ID del contenedor HTML que diseñaremos en la vista
    this.reportService.exportarHtmlAPdf('resumen-gerencial-pdf', 'Resumen_Gerencial');
  }
}