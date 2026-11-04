import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  PagosReales,
  Tarifa,
  cargarPagosReales,
  cargarTarifas,
  conTarifa,
  guardarPagosReales,
  guardarTarifas,
  sinTarifa,
  tarifaParaMes,
} from '../services/tarifaService';

interface TarifaContextType {
  tarifas: Tarifa[];
  pagosReales: PagosReales;
  /** Tarifa diaria vigente en un mes (YYYY-MM). */
  tarifaPara: (mes: string) => number;
  /** Define la tarifa desde un mes; monto 0 o vacío la elimina. */
  definirTarifa: (desde: string, monto: number) => void;
  /** Registra el monto líquido realmente recibido en un mes; null lo borra. */
  definirPagoReal: (mes: string, monto: number | null) => void;
}

export const TarifaContext = createContext<TarifaContextType>({
  tarifas: [],
  pagosReales: {},
  tarifaPara: () => 0,
  definirTarifa: () => {},
  definirPagoReal: () => {},
});

export const TarifaProvider = ({ children }: { children: React.ReactNode }) => {
  const [tarifas, setTarifas] = useState<Tarifa[]>([]);
  const [pagosReales, setPagosReales] = useState<PagosReales>({});

  useEffect(() => {
    cargarTarifas().then(setTarifas);
    cargarPagosReales().then(setPagosReales);
  }, []);

  const definirTarifa = useCallback((desde: string, monto: number) => {
    setTarifas(prev => {
      const next = monto > 0 ? conTarifa(prev, desde, monto) : sinTarifa(prev, desde);
      guardarTarifas(next);
      return next;
    });
  }, []);

  const definirPagoReal = useCallback((mes: string, monto: number | null) => {
    setPagosReales(prev => {
      const next = { ...prev };
      if (monto === null) delete next[mes];
      else next[mes] = monto;
      guardarPagosReales(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      tarifas,
      pagosReales,
      tarifaPara: (mes: string) => tarifaParaMes(tarifas, mes),
      definirTarifa,
      definirPagoReal,
    }),
    [tarifas, pagosReales, definirTarifa, definirPagoReal],
  );

  return <TarifaContext.Provider value={value}>{children}</TarifaContext.Provider>;
};
