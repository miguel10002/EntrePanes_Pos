export type TipoMerma = 'VENCIMIENTO' | 'DAÑO' | 'PRODUCCION' | 'OTRO';

export interface Merma {
  id: string;
  inventarioItemId: string; // Puede ser un producto o un insumo
  nombreItem: string;
  cantidad: number;
  tipo: TipoMerma;
  motivo: string; // Explicación detallada: "Se cayó la bandeja al piso"
  fecha: string; // ISO String
  usuarioId: string;
}