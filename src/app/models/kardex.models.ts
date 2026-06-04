export type TipoMovimientoKardex = 'COMPRA' | 'VENTA' | 'AJUSTE' | 'MERMA' | 'DEVOLUCION';

export interface MovimientoKardex {
  id: string;
  productoId: string;
  productoNombre: string; // Guardamos el nombre en el momento del movimiento por historial
  tipo: TipoMovimientoKardex;
  cantidad: number; // Siempre positivo. El impacto (+ o -) lo define el 'tipo'
  stockAnterior: number;
  stockNuevo: number;
  fecha: string; // Formato ISO
  usuarioId: string; // Quién hizo el movimiento
  motivo: string; // Ej: "Compra a proveedor X", "Pan quemado", "Venta Ticket #123"
}