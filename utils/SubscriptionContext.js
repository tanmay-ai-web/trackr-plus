import React, { createContext, useContext, useState } from 'react';
import { mockSubscriptions } from '../data/mockData';

const SubscriptionContext = createContext();

export const SubscriptionProvider = ({ children }) => {
  const [subscriptions, setSubscriptions] = useState(mockSubscriptions);

  const addSubscription = (sub) => {
    setSubscriptions((prev) => [...prev, sub]);
  };

  const removeSubscription = (id) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
  };

  const addScannedSubscriptions = (newSubs) => {
    setSubscriptions((prev) => {
      const existingIds = new Set(prev.map((s) => s.id));
      const toAdd = newSubs.filter((s) => !existingIds.has(s.id));
      return [...prev, ...toAdd];
    });
  };

  return (
    <SubscriptionContext.Provider
      value={{ subscriptions, addSubscription, removeSubscription, addScannedSubscriptions }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscriptions = () => {
  const context = useContext(SubscriptionContext);
  if (!context) throw new Error('useSubscriptions must be used within SubscriptionProvider');
  return context;
};
