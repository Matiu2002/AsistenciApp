// Funciones utilitarias para el cálculo de pago

/**
 * Calcula el pago bruto considerando el impuesto de boleta de honorarios en Chile (2024: 12,25%)
 * @param liquido Monto liquido
 * @returns Monto bruto
 */
export function calcularPagoLiquido(liquido: number): number {
  const impuesto = 0.1525;
  return Math.round(liquido * 100 / ((1 - impuesto) * 100));
} 