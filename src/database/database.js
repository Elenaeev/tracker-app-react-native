import * as SQLite from 'expo-sqlite';
import { initializeDatabase } from './schema';

let databasePromise;

export function getDatabase() {

  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync('tracker.db');

      await db.execAsync('PRAGMA journal_mode = WAL;');
      await db.execAsync('PRAGMA foreign_keys = ON;');

      await initializeDatabase(db);

      return db;
    })().catch((error) => {
      databasePromise = undefined;
      throw error;
    });
  }

  return databasePromise;
}

export async function resetDatabase() {
  // Close the existing cached connection
  if (databasePromise) {
    const db = await databasePromise;
    await db.closeAsync();
    databasePromise = undefined;
  }

  // Now it is safe to delete the database
  await SQLite.deleteDatabaseAsync('tracker.db');

  console.log('Database deleted!');
}