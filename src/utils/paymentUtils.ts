// Funciones utilitarias para el cálculo de pago
import { RETENCION_DEFAULT } from '../services/retencionService';

/**
 * Calcula el pago bruto considerando la retención de boleta de honorarios en Chile
 * @param liquido Monto liquido
 * @param retencion Tasa de retención (ej: 0.1525). Por defecto, el valor de respaldo local.
 * @returns Monto bruto
 */
export function calcularPagoLiquido(liquido: number, retencion: number = RETENCION_DEFAULT): number {
  return Math.round(liquido * 100 / ((1 - retencion) * 100));
}
