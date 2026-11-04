import React, { createContext, useEffect, useMemo, useState } from 'react';
import {
  RETENCION_FALLBACK,
  TablaRetencion,
  obtenerTablaRetencion,
  tasaParaAnio,
} from '../services/retencionService';

interface RetencionContextType {
  /** Tasa del año en curso. */
  retencion: number;
  /** Tasa para un año cualquiera, según la tabla de Firebase. */
  tasaPara: (anio: number) => number;
}

export const RetencionContext = createContext<RetencionContextType>({
  retencion: tasaParaAnio(RETENCION_FALLBACK),
  tasaPara: anio => tasaParaAnio(RETENCION_FALLBACK, anio),
});

export const RetencionProvider = ({ children }: { children: React.ReactNode }) => {
  const [tabla, setTabla] = useState<TablaRetencion>(RETENCION_FALLBACK);

  useEffect(() => {
    obtenerTablaRetencion().then(setTabla);
  }, []);

  const value = useMemo(
    () => ({
      retencion: tasaParaAnio(tabla),
      tasaPara: (anio: number) => tasaParaAnio(tabla, anio),
    }),
    [tabla],
  );

  return <RetencionContext.Provider value={value}>{children}</RetencionContext.Provider>;
};
