import { Component, inject, ViewChild, ElementRef, AfterViewInit, OnDestroy, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import Chart from 'chart.js/auto'; // Importamos el motor de gráficos completo

// Inyectamos nuestros servicios (Nuestras fuentes de la verdad)
import { InventoryService } from '../../../../core/services/inventory';
import { KardexService } from '../../../../core/services/kardex';
import { PurchaseService } from '../../../../core/services/purchase';
import { CustomerService } from '../../../../core/services/customer';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export default class DashboardComponent implements AfterViewInit, OnDestroy {
  // Servicios
  public inventoryService = inject(InventoryService);
  public kardexService = inject(KardexService);
  public purchaseService = inject(PurchaseService);
  public customerService = inject(CustomerService);

  // Referencias a los elementos <canvas> del HTML
  @ViewChild('chartVentas') chartVentasRef!: ElementRef;
  @ViewChild('chartStock') chartStockRef!: ElementRef;
  @ViewChild('chartMermas') chartMermasRef!: ElementRef;

  // Instancias de los gráficos para poder destruirlos al salir de la pantalla
  private chartVentas: Chart | null = null;
  private chartStock: Chart | null = null;
  private chartMermas: Chart | null = null;

  ngAfterViewInit(): void {
    // Cuando el HTML ya está dibujado, renderizamos los gráficos
    this.renderizarGraficoVentas();
    this.renderizarGraficoStock();
    this.renderizarGraficoMermas();
  }

  ngOnDestroy(): void {
    // BUENA PRÁCTICA SENIOR: Evitar fugas de memoria (Memory Leaks)
    if (this.chartVentas) this.chartVentas.destroy();
    if (this.chartStock) this.chartStock.destroy();
    if (this.chartMermas) this.chartMermas.destroy();
  }

  // GRÁFICO 1: Líneas (Simulación de Ventas de la Semana)
  private renderizarGraficoVentas() {
    const ctx = this.chartVentasRef.nativeElement.getContext('2d');
    
    // En un sistema real, extraeríamos esto de CashService filtrando por fecha
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const ventasSimuladas = [1200, 1900, 1500, 2200, 3500, 4200, 3800];

    this.chartVentas = new Chart(ctx, {
      type: 'line',
      data: {
        labels: dias,
        datasets: [{
          label: 'Ingresos (S/)',
          data: ventasSimuladas,
          borderColor: 'rgb(59, 130, 246)', // Blue-500 Tailwind
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4 // Hace que la línea sea curva (smooth)
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  // GRÁFICO 2: Barras (Top Productos con más Stock)
  private renderizarGraficoStock() {
    const ctx = this.chartStockRef.nativeElement.getContext('2d');
    
    // Extraemos la data real de nuestro servicio de inventario
    const topStock = [...this.inventoryService.inventario()]
      .sort((a, b) => b.stockActual - a.stockActual)
      .slice(0, 5); // Tomamos los 5 con más stock

    this.chartStock = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: topStock.map(p => p.nombre.substring(0, 15)), // Truncamos nombres largos
        datasets: [{
          label: 'Unidades en Almacén',
          data: topStock.map(p => p.stockActual),
          backgroundColor: 'rgb(16, 185, 129)', // Green-500
          borderRadius: 4
        }]
      },
      options: { responsive: true, maintainAspectRatio: false }
    });
  }

  // GRÁFICO 3: Doughnut (Distribución de Movimientos Kardex)
  private renderizarGraficoMermas() {
    const ctx = this.chartMermasRef.nativeElement.getContext('2d');
    
    // Calculamos cuántos movimientos hay de cada tipo
    const movimientos = this.kardexService.historial();
    const compras = movimientos.filter(m => m.tipo === 'COMPRA').length;
    const ventas = movimientos.filter(m => m.tipo === 'VENTA').length;
    const mermas = movimientos.filter(m => m.tipo === 'MERMA').length;

    this.chartMermas = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Compras', 'Ventas', 'Mermas/Pérdidas'],
        datasets: [{
          data: [compras, ventas, mermas],
          backgroundColor: [
            'rgb(139, 92, 246)', // Purple
            'rgb(59, 130, 246)', // Blue
            'rgb(239, 68, 68)'   // Red
          ],
          borderWidth: 0
        }]
      },
      options: { 
        responsive: true, 
        maintainAspectRatio: false,
        cutout: '70%' // Hace que el anillo sea más delgado
      }
    });
  }
}