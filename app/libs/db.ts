import Database from '@tauri-apps/plugin-sql';

let database: Database | null = null;

export async function getDb(): Promise<Database> {
    if (database) return database;

    database = await Database.load('sqlite:db.db');
    return database;
}

const db = await getDb()
export default db