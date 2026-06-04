import { Component, inject, signal } from '@angular/core';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Para usar [(ngModel)] en inputs simples
import { CashService } from '../../../../core/services/cash';

@Component({
  selector: 'app-caja',
  standalone: true,
  imports: [DatePipe, CurrencyPipe, FormsModule],
  templateUrl: './caja.html'
})
export default class CajaComponent {
  public cashService = inject(CashService);

  // Variables para los formularios rápidos
  montoApertura = signal(100); // 100 soles de cambio base por defecto
  montoArqueo = signal(0);
  montoManual = signal(0);
  motivoManual = signal('');

  // Lógica de interfaz
  abrirTurno() {
    if (this.montoApertura() < 0) return alert('El monto no puede ser negativo');
    this.cashService.abrirCaja(this.montoApertura(), 'admin-01');
  }

  cerrarTurno() {
    if (confirm(`¿Confirmas que contaste físicamente S/ ${this.montoArqueo()} en la gaveta?`)) {
      this.cashService.cerrarCaja(this.montoArqueo());
    }
  }

  registrarEgreso() {
    if (this.montoManual() <= 0 || !this.motivoManual()) return alert('Datos inválidos');
    this.cashService.registrarMovimiento('EGRESO_MANUAL', this.montoManual(), this.motivoManual());
    this.limpiarFormulario();
  }

  registrarIngreso() {
    if (this.montoManual() <= 0 || !this.motivoManual()) return alert('Datos inválidos');
    this.cashService.registrarMovimiento('INGRESO_MANUAL', this.montoManual(), this.motivoManual());
    this.limpiarFormulario();
  }

  private limpiarFormulario() {
    this.montoManual.set(0);
    this.motivoManual.set('');
  }

  // Utilidades visuales
  getBadgeColor(tipo: string): string {
    switch(tipo) {
      case 'VENTA': return 'text-green-600 bg-green-50';
      case 'INGRESO_MANUAL': return 'text-blue-600 bg-blue-50';
      case 'EGRESO_MANUAL': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  }
}