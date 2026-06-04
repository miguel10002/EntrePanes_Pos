export interface Cliente {
  id: string;
  dni: string;
  nombre: string;
  telefono: string;
  correo: string;
  // Métricas automáticas del CRM
  totalGastado: number;       // S/ acumulado histórico
  frecuenciaCompras: number;  // Cuántas veces ha venido a comprar
  ultimaCompra?: string;      // Fecha de su última visita
  fechaRegistro: string;
}