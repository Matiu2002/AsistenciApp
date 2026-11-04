import { MarkedDatesType } from '../types';
import { calcularPagoLiquido } from './paymentUtils';

export const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
export const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export interface DiasConteo {
  completos: number;
  medios: number;
}

/** Años con asistencia registrada, más el año actual, de menor a mayor. */
export function aniosDisponibles(markedDates: MarkedDatesType): number[] {
  const set = new Set<number>([new Date().getFullYear()]);
  for (const date in markedDates) {
    const y = parseInt(date.slice(0, 4), 10);
    if (!isNaN(y)) set.add(y);
  }
  return Array.from(set).sort((a, b) => a - b);
}

/** Cuenta días completos (azul) y medios (rojo) cuya fecha empieza con el prefijo (YYYY o YYYY-MM). */
export function contarDias(markedDates: MarkedDatesType, prefijo: string): DiasConteo {
  let completos = 0;
  let medios = 0;
  for (const date in markedDates) {
    if (!date.startsWith(prefijo)) continue;
    const color = markedDates[date].dotColor;
    if (color === 'blue') completos++;
    else if (color === 'red') medios++;
  }
  return { completos, medios };
}

/** Ingreso de cada mes (índice 0 = enero) de un año, con la tarifa vigente en ese mes. Bruto usa la retención de ese año. */
export function ingresosPorMes(
  markedDates: MarkedDatesType,
  anio: number,
  tarifaPara: (mes: string) => number,
  tasa: number,
  tipo: 'liquido' | 'bruto',
): number[] {
  return MESES.map((_, i) => {
    const prefijo = `${anio}-${String(i + 1).padStart(2, '0')}`;
    const pagoDiario = tarifaPara(prefijo);
    const { completos, medios } = contarDias(markedDates, prefijo);
    const liquido = completos * pagoDiario + (medios * pagoDiario) / 2;
    return tipo === 'liquido' ? liquido : calcularPagoLiquido(liquido, tasa);
  });
}

export const formatoPesos = (n: number) => `$${Math.round(n).toLocaleString('es-CL')}`;

export const formatoPorcentaje = (tasa: number) =>
  (tasa * 100).toFixed(2).replace(/0$/, '').replace('.', ',');

/** Monto líquido realmente recibido por mes (null si no se registró). */
export function pagosRealesPorMes(pagosReales: Record<string, number>, anio: number): (number | null)[] {
  return MESES.map((_, i) => pagosReales[`${anio}-${String(i + 1).padStart(2, '0')}`] ?? null);
}
