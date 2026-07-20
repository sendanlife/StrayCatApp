import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Feeder, initialFeeders } from '../data/mockData';

interface FeederContextType {
  feeders: Feeder[];
  updateFeeder: (id: string, updates: Partial<Feeder>) => void;
}

const FeederContext = createContext<FeederContextType | undefined>(undefined);

export const FeederProvider = ({ children }: { children: ReactNode }) => {
  const [feeders, setFeeders] = useState<Feeder[]>(initialFeeders);

  const updateFeeder = (id: string, updates: Partial<Feeder>) => {
    setFeeders(prev =>
      prev.map(feeder => (feeder.id === id ? { ...feeder, ...updates, lastUpdated: 'Just now' } : feeder))
    );
  };

  return (
    <FeederContext.Provider value={{ feeders, updateFeeder }}>
      {children}
    </FeederContext.Provider>
  );
};

export const useFeeders = () => {
  const context = useContext(FeederContext);
  if (!context) {
    throw new Error('useFeeders must be used within a FeederProvider');
  }
  return context;
};
