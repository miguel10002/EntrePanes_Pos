export interface IngredienteReceta {
  insumoId: string;
  nombreInsumo: string; // Lo guardamos para que la vista sea más rápida
  cantidad: number;     // Cuánto de este insumo se usa
  unidadMedida: string; // gr, ml, unidades
}

export interface Receta {
  productoId: string;
  ingredientes: IngredienteReceta[];
  ultimaActualizacion: string;
}