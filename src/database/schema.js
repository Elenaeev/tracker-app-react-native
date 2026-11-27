export async function initializeDatabase(db) {
    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
            local_id TEXT PRIMARY KEY NOT NULL,
            server_id INTEGER UNIQUE,
            name TEXT NOT NULL,
            weight REAL NOT NULL,
            start_weight REAL NOT NULL,
            activity_level REAL NOT NULL,
            age INTEGER NOT NULL,
            height INTEGER NOT NULL,
            gender TEXT NOT NULL,
            goal REAL NOT NULL,
            calories INTEGER NOT NULL,
            carbs REAL NOT NULL,
            protein REAL NOT NULL,
            fat REAL NOT NULL,
            sync_status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS foods (
            local_id TEXT PRIMARY KEY NOT NULL,
            server_id INTEGER UNIQUE,
            user_id TEXT,
            name TEXT NOT NULL,
            calories REAL NOT NULL DEFAULT 0,
            protein REAL NOT NULL DEFAULT 0,
            carbohydrates REAL NOT NULL DEFAULT 0,
            fat REAL NOT NULL DEFAULT 0,
            default_serving_name TEXT,
            default_serving_weight_grams REAL,
            image_url TEXT,
            barcode TEXT,
            sync_status TEXT NOT NULL DEFAULT 'pending',
            updated_at TEXT NOT NULL,
            deleted_at TEXT,

            FOREIGN KEY (user_id)
                REFERENCES users(local_id)
                ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS food_records (
            local_id TEXT PRIMARY KEY NOT NULL,
            server_id INTEGER UNIQUE,
            user_id TEXT NOT NULL,
            food_id TEXT NOT NULL,
            source TEXT NOT NULL DEFAULT 'custom',
            date TEXT NOT NULL,
            quantity REAL NOT NULL,
            type TEXT NOT NULL,
            sync_status TEXT NOT NULL DEFAULT 'pending',
            updated_at TEXT NOT NULL,
            deleted_at TEXT,

            FOREIGN KEY (user_id)
                REFERENCES users(local_id)
                ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS favorite_foods (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            food_id TEXT NOT NULL,
            source TEXT NOT NULL DEFAULT 'custom',
            created_at TEXT NOT NULL,

            UNIQUE(source, food_id)
        );

        CREATE TABLE IF NOT EXISTS weight_progress (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            weight REAL NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE UNIQUE INDEX IF NOT EXISTS unique_daily_weight
            ON weight_progress(date);

        CREATE INDEX IF NOT EXISTS idx_foods_user_id
            ON foods(user_id);

        CREATE INDEX IF NOT EXISTS idx_foods_barcode
            ON foods(barcode);

        CREATE INDEX IF NOT EXISTS idx_food_records_user_date
            ON food_records(user_id, date);

        CREATE INDEX IF NOT EXISTS idx_food_records_food_id
            ON food_records(food_id);
    `);
}