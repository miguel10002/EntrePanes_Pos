export interface Proveedor {
  id: string;
  nombre: string;
  ruc?: string;
  telefono?: string;
}

export interface DetalleCompra {
  productoId: string;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number; // cantidad * precioUnitario
}

export interface Compra {
  id: string;
  proveedorId: string;
  proveedorNombre: string;
  fecha: string; // ISO string
  total: number; // Suma de todos los subtotales
  detalles: DetalleCompra[];
  estado: 'COMPLETADA' | 'ANULADA';
  usuarioId: string; // Quién registró la compra
}