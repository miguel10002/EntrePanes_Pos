export type ModuloSistema = 'INVENTARIO' | 'KARDEX' | 'COMPRAS' | 'CAJA' | 'RECETAS' | 'MERMAS' | 'VENTAS' | 'SEGURIDAD';
export type AccionAuditoria = 'CREAR' | 'EDITAR' | 'ELIMINAR' | 'ANULAR' | 'APERTURA' | 'CIERRE' | 'ACCESO';

export interface RegistroAuditoria {
  id: string;
  usuarioId: string; // En el futuro será el ID real del login
  usuarioNombre: string;
  modulo: ModuloSistema;
  accion: AccionAuditoria;
  descripcion: string; // Ej: "Cambió el precio del Pan de S/1 a S/2"
  fechaHora: string; // ISO String para precisión exacta
  datosTecnicos?: string; // (Opcional) Un JSON con los datos anteriores para poder revertir errores
}