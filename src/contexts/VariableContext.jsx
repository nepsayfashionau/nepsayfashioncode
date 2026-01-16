import React, { createContext, useContext } from 'react';

const VariableContext = createContext();

export function VariableProvider({ children }) {
  // Global Static Variables
  const settings = {
    currency: 'रु',
    symbol: 'NPR',
  };

  // Reusable formatting logic
  const formatPrice = (amount) => {
    if (amount === undefined || amount === null) return `${settings.currency} 0`;
    return `${settings.currency} ${Number(amount).toLocaleString()}`;
  };

  const value = {
    ...settings,
    formatPrice
  };

  return (
    <VariableContext.Provider value={value}>
      {children}
    </VariableContext.Provider>
  );
}

export const useVariables = () => useContext(VariableContext);