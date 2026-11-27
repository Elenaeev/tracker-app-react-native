import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';

import { getDatabase } from '../database/database';
import { initializeFoodSearchDatabase, rebuildFoodSearch } from '../database/foodSearch';

import { useUsdaDatabase } from './UsdaDatabaseContext';
import { useOpenFoodFactsDatabase } from './OpenFoodFactsDatabaseContext';

const FoodSearchContext = createContext(null);

function FoodSearchBridge({ children }) {
  const searchDb = useSQLiteContext();
  const usdaDb = useUsdaDatabase();
  const offDb = useOpenFoodFactsDatabase();

  const [isReady, setIsReady] = useState(false);
  const [reset, setReset] = useState(false);

    useEffect(() => {
    let isMounted = true;

    async function initialize() {
        try {
          console.log('here')
        const trackerDb = await getDatabase();

        await initializeFoodSearchDatabase(searchDb);

        const result = await searchDb.getFirstAsync(
            `SELECT value FROM food_search_metadata
            WHERE key = 'catalogue_version'`
        );

        if (result?.value !== '1') {
            await rebuildFoodSearch({
                searchDb,
                trackerDb,
                usdaDb,
                offDb,
            });
        }
        if (isMounted) {
            setIsReady(true);
        }
        } catch (error) {
        console.error('Food search initialization failed:', error);
        }
    }

    initialize();

    return () => {
        isMounted = false;
    };
    }, [searchDb, usdaDb, offDb]);

  return (
    <FoodSearchContext.Provider value={{ db: searchDb, isReady, reset, setReset }}>
      {children}
    </FoodSearchContext.Provider>
  );
}

export function FoodSearchDatabaseProvider({ children }) {
  return (
    <SQLiteProvider databaseName="food_search.db">
      <FoodSearchBridge>{children}</FoodSearchBridge>
    </SQLiteProvider>
  );
}

export function useFoodSearchDatabase() {
  const context = useContext(FoodSearchContext);

  if (!context) {
    throw new Error(
      'useFoodSearchDatabase must be used inside FoodSearchDatabaseProvider'
    );
  }

  return context;
}