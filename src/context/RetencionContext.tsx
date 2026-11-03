import React, { createContext, useEffect, useState } from 'react';
import {
  RETENCION_FALLBACK,
  TablaRetencion,
  obtenerTablaRetencion,
  tasaParaAnio,
} from '../services/retencionService';

export const RetencionContext = createContext<{ retencion: number }>({
  retencion: tasaParaAnio(RETENCION_FALLBACK),
});

export const RetencionProvider = ({ children }: { children: React.ReactNode }) => {
  const [tabla, setTabla] = useState<TablaRetencion>(RETENCION_FALLBACK);

  useEffect(() => {
    obtenerTablaRetencion().then(setTabla);
  }, []);

  return (
    <RetencionContext.Provider value={{ retencion: tasaParaAnio(tabla) }}>
      {children}
    </RetencionContext.Provider>
  );
};
