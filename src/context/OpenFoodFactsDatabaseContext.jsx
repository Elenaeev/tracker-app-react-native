
import React, { createContext, useContext } from 'react';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';

const OpenFoodFactsDatabaseContext = createContext(null);

function OpenFoodFactsDatabaseBridge({ children }) {
    const db = useSQLiteContext();

    return (
        <OpenFoodFactsDatabaseContext.Provider value={db}>
            {children}
        </OpenFoodFactsDatabaseContext.Provider>
    );
}

export function OpenFoodFactsDatabaseProvider({ children }) {
    return (
        <SQLiteProvider
            databaseName="openfoodfacts.db"
            assetSource={{
                assetId: require('../../assets/databases/openfoodfacts.db'),
            }}
        >
            <OpenFoodFactsDatabaseBridge>
                {children}
            </OpenFoodFactsDatabaseBridge>
        </SQLiteProvider>
    );
}

export function useOpenFoodFactsDatabase() {
    const db = useContext(OpenFoodFactsDatabaseContext);

    if (!db) {
        throw new Error(
            'useOpenFoodFactsDatabase must be used inside OpenFoodFactsDatabaseProvider'
        );
    }

    return db;
}
