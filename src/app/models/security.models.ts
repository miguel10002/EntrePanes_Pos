// Lista estricta de todo lo que se puede hacer en el sistema
export type Permiso = 
  | 'inventario.ver' | 'inventario.crear' | 'inventario.editar' | 'inventario.eliminar'
  | 'ventas.ver' | 'ventas.crear' | 'ventas.anular'
  | 'caja.abrir' | 'caja.cerrar' | 'caja.movimientos'
  | 'compras.crear'
  | 'mermas.crear'
  | 'reportes.descargar'
  | 'auditoria.ver';

export interface UsuarioAutenticado {
  id: string;
  nombre: string;
  rol: string;
  permisos: Permiso[]; // Aquí guardamos qué puede hacer este usuario exactamente
}