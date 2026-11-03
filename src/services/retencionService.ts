import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore, doc, getDoc } from '@react-native-firebase/firestore';

const CACHE_KEY = 'retencion_honorarios_v1';

// Tabla de respaldo (Ley 21.133). Se usa si no hay red ni caché.
export const RETENCION_FALLBACK: Record<string, number> = {
  '2024': 0.1375,
  '2025': 0.145,
  '2026': 0.1525,
  '2027': 0.16,
  default: 0.17,
};

export const RETENCION_DEFAULT = RETENCION_FALLBACK['2026'];

export type TablaRetencion = Record<string, number>;

const esTablaValida = (t: any): t is TablaRetencion =>
  t && typeof t === 'object' && Object.values(t).every(v => typeof v === 'number' && v > 0 && v < 1);

/** Devuelve la tasa para un año a partir de una tabla. */
export function tasaParaAnio(tabla: TablaRetencion, anio: number = new Date().getFullYear()): number {
  return tabla[String(anio)] ?? tabla.default ?? RETENCION_FALLBACK.default;
}

/** Lee la tabla desde Firestore (config/retencionHonorarios); si falla usa caché y luego respaldo. */
export async function obtenerTablaRetencion(): Promise<TablaRetencion> {
  try {
    const snap = await getDoc(doc(getFirestore(), 'config', 'retencionHonorarios'));
    const data = snap.data();
    if (esTablaValida(data)) {
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
      return data;
    }
  } catch (e) {
    console.warn('No se pudo leer la retención desde Firestore', e);
  }
  try {
    const cache = await AsyncStorage.getItem(CACHE_KEY);
    if (cache) {
      const parsed = JSON.parse(cache);
      if (esTablaValida(parsed)) return parsed;
    }
  } catch {}
  return RETENCION_FALLBACK;
}
