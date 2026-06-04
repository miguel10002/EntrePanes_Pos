import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { PermissionService } from '../services/permission';

// Guard para verificar permisos antes de activar rutas
export const permissionGuard: CanActivateFn = (route, state) => {
  const permissionService = inject(PermissionService);
  const router = inject(Router);

  // Leemos qué permiso necesita esta ruta desde la configuración del router
  const permisoRequerido = route.data?.['permisoRequerido'];

  if (!permisoRequerido) {
    // Si la ruta no exige permisos especiales, pasa libre
    return true; 
  }

  // Verificamos si el usuario tiene el permiso
  if (permissionService.hasPermission(permisoRequerido)) {
    return true;
  }

  // Si no tiene permiso, lo pateamos a una pantalla de acceso denegado (o al dashboard)
  alert('Acceso Denegado: No tienes los permisos necesarios para entrar a este módulo.');
  router.navigate(['/admin/dashboard']);
  return false;
};