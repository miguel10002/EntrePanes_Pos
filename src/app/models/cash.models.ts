export type EstadoCaja = 'ABIERTA' | 'CERRADA';
export type TipoMovimientoCaja = 'APERTURA' | 'VENTA' | 'INGRESO_MANUAL' | 'EGRESO_MANUAL' | 'CIERRE';

export interface MovimientoCaja {
  id: string;
  tipo: TipoMovimientoCaja;
  monto: number;
  descripcion: string;
  fecha: string; // ISO String
}

export interface SesionCaja {
  id: string;
  fechaApertura: string;
  fechaCierre?: string;
  montoInicial: number;
  ingresosTotales: number; // Suma de ventas + ingresos manuales
  egresosTotales: number;  // Suma de egresos manuales
  montoCalculado: number;  // Inicial + Ingresos - Egresos
  montoRealArqueo?: number; // Lo que el cajero cuenta físicamente con sus manos al cerrar
  diferencia?: number;      // Calculado vs Real (Negativo es pérdida, Positivo es sobra)
  estado: EstadoCaja;
  movimientos: MovimientoCaja[];
  usuarioId: string;
}