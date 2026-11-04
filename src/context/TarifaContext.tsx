import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Tarifa,
  cargarTarifas,
  conTarifa,
  guardarTarifas,
  sinTarifa,
  tarifaParaMes,
} from '../services/tarifaService';

interface TarifaContextType {
  tarifas: Tarifa[];
  /** Tarifa diaria vigente en un mes (YYYY-MM). */
  tarifaPara: (mes: string) => number;
  /** Define la tarifa desde un mes; monto 0 o vacío la elimina. */
  definirTarifa: (desde: string, monto: number) => void;
}

export const TarifaContext = createContext<TarifaContextType>({
  tarifas: [],
  tarifaPara: () => 0,
  definirTarifa: () => {},
});

export const TarifaProvider = ({ children }: { children: React.ReactNode }) => {
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);

  useEffect(() => {
    cargarTarifas().then(setTarifas);
  }, []);

  const definirTarifa = useCallback((desde: string, monto: number) => {
    setTarifas(prev => {
      const next = monto > 0 ? conTarifa(prev, desde, monto) : sinTarifa(prev, desde);
      guardarTarifas(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      tarifas,
      tarifaPara: (mes: string) => tarifaParaMes(tarifas, mes),
      definirTarifa,
    }),
    [tarifas, definirTarifa],
  );

  return <TarifaContext.Provider value={value}>{children}</TarifaContext.Provider>;
};
