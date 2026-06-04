import { Routes } from '@angular/router';
import { permissionGuard } from './core/guards';

export const routes: Routes = [
  // Ruta por defecto: redirige al dashboard
  {
    path: '',
    redirectTo: '/admin/dashboard',
    pathMatch: 'full'
  },
  // Ruta para inventario
  {
    path: 'admin/inventario',
    loadComponent: () => import('./modules/admin/modules/inventario/inventario'),
    canActivate: [permissionGuard],
    data: { permisoRequerido: 'inventario.ver' } // <- Solo entra si tiene este permiso
  },

{
  path: 'admin/kardex',
  loadComponent: () => import('./modules/admin/modules/kardex/kardex')
},
{
  path: 'admin/compras',
  loadComponent: () => import('./modules/admin/modules/compras/compras')
},
{
  path: 'admin/caja',
  loadComponent: () => import('./modules/admin/modules/caja/caja')
},
{
  path: 'admin/recetas',
  loadComponent: () => import('./modules/admin/modules/recetas/recetas')
},
{
  path: 'admin/mermas',
  loadComponent: () => import('./modules/admin/modules/mermas/mermas')
},
{
  path: 'admin/auditoria',
  loadComponent: () => import('./modules/admin/modules/auditoria/auditoria')
},
{
  path: 'admin/clientes',
  loadComponent: () => import('./modules/admin/modules/clientes/clientes')
},
{
  path: 'admin/reportes',
  loadComponent: () => import('./modules/admin/modules/reportes/reportes')
},
{
  path: 'admin/dashboard',
  loadComponent: () => import('./modules/admin/modules/dashboard/dashboard')
},
{
  path: '**',
  redirectTo: '/admin/dashboard'
}
];
