import React, { createContext, useContext, useEffect, useState } from 'react';
import { Feeder, initialFeeders } from '../data/mockData';

// 1. Define the shape of your context
interface FeederContextType {
  feeders: Feeder[];
  setFeeders: React.Dispatch<React.SetStateAction<Feeder[]>>;
}

const FeederContext = createContext<FeederContextType | undefined>(undefined);

export const FeederProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load the initial static data from your mockData file
  const [feeders, setFeeders] = useState<Feeder[]>(initialFeeders);

  // 2. THE MOCK TELEMETRY ENGINE
  useEffect(() => {
    // Run this simulation every 5 seconds (5000 milliseconds)
    const telemetryInterval = setInterval(() => {
      
      setFeeders((currentFeeders) => {
        return currentFeeders.map((feeder) => {
          // Give each feeder a 15% chance to change during this "tick"
          if (Math.random() < 0.15) {
            
            // Randomize the event type (Did a cat eat, or did a human refill?)
            const eventChance = Math.random();
            let newFullness = feeder.fullness;

            if (eventChance > 0.8) {
              // 20% chance: A volunteer refilled it!
              newFullness = 100;
            } else {
              // 80% chance: A stray cat ate some food (drops by 5% to 25%)
              const amountEaten = Math.floor(Math.random() * 20) + 5; 
              newFullness = Math.max(0, feeder.fullness - amountEaten);
            }

            // Return the updated feeder, and change its timestamp
            return {
              ...feeder,
              fullness: newFullness,
              lastUpdated: 'Just now', // Instantly shows it received fresh telemetry
              isAvailable: newFullness > 0 // Automatically mark unavailable if empty
            };
          }
          
          // If the feeder didn't roll the 15% chance, leave it exactly as is
          return feeder;
        });
      });
      
    }, 5000); // You can change this number (e.g., 10000 for every 10 seconds)

    // Cleanup the interval if the app closes
    return () => clearInterval(telemetryInterval);
  }, []);

  return (
    <FeederContext.Provider value={{ feeders, setFeeders }}>
      {children}
    </FeederContext.Provider>
  );
};

// Custom hook to use the context easily in other files
export const useFeeders = () => {
  const context = useContext(FeederContext);
  if (!context) {
    throw new Error('useFeeders must be used within a FeederProvider');
  }
  return context;
};