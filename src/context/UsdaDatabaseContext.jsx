import React, { createContext, useContext } from 'react';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';

const UsdaDatabaseContext = createContext(null);

function UsdaDatabaseBridge({ children }) {
    const db = useSQLiteContext();

    return (
        <UsdaDatabaseContext.Provider value={db}>
            {children}
        </UsdaDatabaseContext.Provider>
    );
}

export function UsdaDatabaseProvider({ children }) {
    return (
        <SQLiteProvider
            databaseName="usda.db"
            assetSource={{
                assetId: require('../../assets/databases/usda.db'),
            }}
        >
            <UsdaDatabaseBridge>
                {children}
            </UsdaDatabaseBridge>
        </SQLiteProvider>
    );
}

export function useUsdaDatabase() {
    const db = useContext(UsdaDatabaseContext);

    if (!db) {
        throw new Error(
            'useUsdaDatabase must be used inside UsdaDatabaseProvider'
        );
    }

    return db;
}
