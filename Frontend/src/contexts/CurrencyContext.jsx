import React, { createContext, useContext, useMemo, useCallback } from 'react';

const CurrencyContext = createContext();

const DUMMY_CURRENCIES = [
  {
    id: 1,
    code: 'ETB',
    name: 'Ethiopian Birr',
    symbol: 'Br',
    isBaseCurrency: true,
    decimalPlaces: 2,
  },
];

export const CurrencyProvider = ({ children }) => {
  const currencies = DUMMY_CURRENCIES;

  const baseCurrency = useMemo(
    () => currencies.find(c => c.isBaseCurrency),
    []
  );

  const formatMoney = useCallback(
    (amount, currencyCode = null) => {
      const currency = currencyCode
        ? currencies.find(c => c.code === currencyCode)
        : baseCurrency;

      const decimals = currency?.decimalPlaces ?? 2;
      const symbol = currency?.symbol ?? '';

      return `${symbol}${Number(amount || 0).toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}`;
    },
    [baseCurrency]
  );

  const contextValue = {
    currencies,
    baseCurrency,
    formatMoney,
    refreshCurrencies: () => {}, // noop
    isLoading: false,
  };

  return (
    <CurrencyContext.Provider value={contextValue}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrencySettings = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrencySettings must be used within a CurrencyProvider');
  }
  return context;
};
