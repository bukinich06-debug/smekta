'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { TProjectCurrency } from '@/lib/currency';

const CurrencyContext = createContext<TProjectCurrency>('RUB');

interface ICurrencyProviderProps {
  currency: TProjectCurrency;
  children: ReactNode;
}

export const CurrencyProvider = ({ currency, children }: ICurrencyProviderProps) => (
  <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>
);

export const useCurrency = (): TProjectCurrency => useContext(CurrencyContext);
