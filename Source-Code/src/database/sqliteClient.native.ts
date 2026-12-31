import * as SQLite from 'expo-sqlite';
import { CREATE_TABLES_SQL, SQLITE_DB_NAME } from './sqliteSchema';

export type NativeDatabase = SQLite.SQLiteDatabase;

export async function openQuizoraDatabase(): Promise<NativeDatabase | null> {
  try {
    const db = await SQLite.openDatabaseAsync(SQLITE_DB_NAME);
    await db.execAsync(CREATE_TABLES_SQL);
    return db;
  } catch {
    return null;
  }
}
