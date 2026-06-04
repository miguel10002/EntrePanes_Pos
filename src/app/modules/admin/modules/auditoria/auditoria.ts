import { Component, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditService } from '../../../../core/services/audit';
import { ModuloSistema, AccionAuditoria } from '../../../../models';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './auditoria.html'
})
export default class AuditoriaComponent {
  public auditService = inject(AuditService);

  // Variables reactivas (Signals) para los filtros de búsqueda
  terminoBusqueda = signal('');
  filtroModulo = signal<ModuloSistema | 'TODOS'>('TODOS');
  filtroAccion = signal<AccionAuditoria | 'TODAS'>('TODAS');

  // COMPUTADO MAGISTRAL: Filtra la lista en tiempo real basado en los 3 filtros anteriores
  // Esto es 100 veces más eficiente que usar Pipes impuros en el HTML.
  logsFiltrados = computed(() => {
    const logs = this.auditService.historial();
    const termino = this.terminoBusqueda().toLowerCase();
    const modulo = this.filtroModulo();
    const accion = this.filtroAccion();

    return logs.filter(log => {
      // 1. Filtro por módulo
      if (modulo !== 'TODOS' && log.modulo !== modulo) return false;
      // 2. Filtro por acción
      if (accion !== 'TODAS' && log.accion !== accion) return false;
      // 3. Filtro por texto (busca en la descripción o en el nombre de usuario)
      if (termino && !log.descripcion.toLowerCase().includes(termino) && !log.usuarioNombre.toLowerCase().includes(termino)) {
        return false;
      }
      return true;
    });
  });

  // Utilidad visual para colores
  getColorAccion(accion: string): string {
    switch(accion) {
      case 'CREAR': return 'text-green-700 bg-green-50 border-green-200';
      case 'EDITAR': return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'ELIMINAR': 
      case 'ANULAR': return 'text-red-700 bg-red-50 border-red-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  }

  // Simulación para probar el servicio visualmente (solo para desarrollo)
  generarLogPrueba() {
    this.auditService.registrarAccion({
      usuarioId: 'admin-01',
      usuarioNombre: 'Administrador Principal',
      modulo: 'INVENTARIO',
      accion: 'EDITAR',
      descripcion: 'Cambió el precio del producto "Pan con Chicharrón" de S/12 a S/15'
    });
  }
}