import AsyncStorage from '@react-native-async-storage/async-storage';

const TARIFAS_KEY = 'tarifas_v1';
const PAGOS_REALES_KEY = 'pagosReales_v1';
const LEGACY_DAILY_KEY = 'dailyPayment';
const ATTENDANCE_KEY = 'markedDates';

/** Tarifa diaria vigente desde un mes (YYYY-MM) hasta que haya otra más reciente. */
export interface Tarifa {
  desde: string;
  monto: number;
}

/** Monto realmente recibido (líquido) por mes: { 'YYYY-MM': monto }. */
export type PagosReales = Record<string, number>;

export const mesActual = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const ordenar = (t: Tarifa[]) => [...t].sort((a, b) => a.desde.localeCompare(b.desde));

/** Tarifa diaria que rige en un mes: la última cuyo "desde" sea <= al mes. 0 si no hay. */
export function tarifaParaMes(tarifas: Tarifa[], mes: string): number {
  let monto = 0;
  for (const t of ordenar(tarifas)) {
    if (t.desde <= mes) monto = t.monto;
    else break;
  }
  return monto;
}

/** Agrega o reemplaza la tarifa que parte en `desde`. */
export function conTarifa(tarifas: Tarifa[], desde: string, monto: number): Tarifa[] {
  return ordenar([...tarifas.filter(t => t.desde !== desde), { desde, monto }]);
}

export function sinTarifa(tarifas: Tarifa[], desde: string): Tarifa[] {
  return tarifas.filter(t => t.desde !== desde);
}

const esTarifas = (t: any): t is Tarifa[] =>
  Array.isArray(t) &&
  t.every(x => x && /^\d{4}-\d{2}$/.test(x.desde) && typeof x.monto === 'number' && x.monto >= 0);

const esPagos = (p: any): p is PagosReales =>
  p && typeof p === 'object' && Object.entries(p).every(([k, v]) => /^\d{4}-\d{2}$/.test(k) && typeof v === 'number');

/**
 * Carga las tarifas. Si aún no existen, migra el antiguo "pago del día" único:
 * rige desde el primer mes con asistencia (o el mes actual si no hay).
 */
export async function cargarTarifas(): Promise<Tarifa[]> {
  try {
    const raw = await AsyncStorage.getItem(TARIFAS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (esTarifas(parsed)) return ordenar(parsed);
    }
    const legacy = parseFloat((await AsyncStorage.getItem(LEGACY_DAILY_KEY)) ?? '');
    if (!legacy || legacy <= 0) return [];
    let desde = mesActual();
    const asistencia = await AsyncStorage.getItem(ATTENDANCE_KEY);
    if (asistencia) {
      const meses = Object.keys(JSON.parse(asistencia)).map(f => f.slice(0, 7)).sort();
      if (meses.length) desde = meses[0];
    }
    const migradas = [{ desde, monto: legacy }];
    await guardarTarifas(migradas);
    return migradas;
  } catch {
    return [];
  }
}

export const guardarTarifas = (t: Tarifa[]) => AsyncStorage.setItem(TARIFAS_KEY, JSON.stringify(t));

export async function cargarPagosReales(): Promise<PagosReales> {
  try {
    const raw = await AsyncStorage.getItem(PAGOS_REALES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (esPagos(parsed)) return parsed;
    }
  } catch {}
  return {};
}

export const guardarPagosReales = (p: PagosReales) => AsyncStorage.setItem(PAGOS_REALES_KEY, JSON.stringify(p));
