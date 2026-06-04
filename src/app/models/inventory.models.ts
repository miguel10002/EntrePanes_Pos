// src/app/models/inventory.models.ts

// Definimos los estados exactos que puede tener un producto
export type EstadoStock = 'Disponible' | 'Stock Bajo' | 'Agotado';

// Este es el contrato estricto de cómo DEBE lucir un ítem en tu inventario
export interface InventarioItem {
  id: string;
  nombre: string;
  descripcion: string;
  precioVenta: number;
  categoriaId: string;
  stockActual: number;
  stockMinimo: number;
  estado: EstadoStock;
  unidadMedida: 'unidades' | 'gr' | 'ml' | 'kg';
  requiereReceta: boolean; // Si es un pan, no requiere receta. Si es un sándwich, sí.
  activo: boolean;
}