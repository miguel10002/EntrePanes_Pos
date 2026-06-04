import { Injectable, signal, computed } from '@angular/core';
import { UsuarioAutenticado, Permiso } from '../../models';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  // En una app real, esto vendría del Backend al hacer Login.
  // Por ahora, simularemos que un "Super Administrador" ya inició sesión
  // para que no te quedes bloqueado fuera de tu propio sistema mientras desarrollas.
  private currentUserSignal = signal<UsuarioAutenticado | null>({
    id: 'admin-01',
    nombre: 'Miguel (Super Admin)',
    rol: 'ADMIN',
    permisos: [
      'inventario.ver', 'inventario.crear', 'inventario.editar', 'inventario.eliminar',
      'ventas.ver', 'ventas.crear', 'ventas.anular',
      'caja.abrir', 'caja.cerrar', 'caja.movimientos',
      'compras.crear', 'mermas.crear', 'reportes.descargar', 'auditoria.ver'
    ]
  });

  public readonly usuarioActual = this.currentUserSignal.asReadonly();

  // Función estrella: Devuelve TRUE si el usuario tiene el permiso, FALSE si no.
  public hasPermission(permisoRequerido: Permiso | string): boolean {
    const user = this.currentUserSignal();
    if (!user) return false;
    
    // Si es ADMIN supremo, podemos darle paso libre (opcional)
    if (user.rol === 'SUPER_ADMIN') return true;

    return user.permisos.includes(permisoRequerido as Permiso);
  }

  // Método para cuando implementes el Login real
  public setUsuarioAutenticado(usuario: UsuarioAutenticado | null): void {
    this.currentUserSignal.set(usuario);
  }
}