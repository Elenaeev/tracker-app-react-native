export async function initializeFoodSearchDatabase(db) {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS food_search (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT NOT NULL,
      food_id TEXT NOT NULL,
      name TEXT NOT NULL,
      calories REAL NOT NULL DEFAULT 0,
      image_url TEXT,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      UNIQUE(source, food_id)
    );

    CREATE TABLE IF NOT EXISTS food_search_metadata (
        key TEXT PRIMARY KEY,
        value TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_food_search_name
    ON food_search(name COLLATE NOCASE);

    CREATE INDEX IF NOT EXISTS idx_food_search_source_id
    ON food_search(source, food_id);
  `);
}



export async function rebuildFoodSearch({
  searchDb,
  trackerDb,
  usdaDb,
  offDb,
}) {
  console.log('Starting rebuild');

  const favourites = await trackerDb.getAllAsync(
    'SELECT source, food_id FROM favorite_foods'
    );
  const favouriteSet = new Set(
    favourites.map(item => `${item.source}:${String(item.food_id)}`)
    );

  await searchDb.runAsync('DELETE FROM food_search');

  async function insertFoods(source, foods, getId, getName, getCalories, getImage) {
    await searchDb.withTransactionAsync(async () => {
      const statement = await searchDb.prepareAsync(`
        INSERT OR IGNORE INTO food_search
          (source, food_id, name, calories, image_url, is_favorite)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      try {
        for (const food of foods) {
          await statement.executeAsync(
            source,
            String(getId(food)),
            getName(food),
            getCalories(food),
            getImage(food),
            favouriteSet.has(`${source}:${String(getId(food))}`) ? 1 : 0
          );
        }
      } finally {
        await statement.finalizeAsync();
      }
    });

    console.log(`${source} inserted:`, foods.length);
  }

  // USDA
  const usdaFoods = await usdaDb.getAllAsync(
    'SELECT fdc_id, name, calories FROM foods'
  );

  await insertFoods(
    'usda',
    usdaFoods,
    food => food.fdc_id,
    food => food.name,
    food => food.calories ?? 0,
    food => null
  );

  // Open Food Facts
  const offFoods = await offDb.getAllAsync(
    'SELECT id, name, brand, calories, image_url FROM foods'
  );

  await insertFoods(
    'off',
    offFoods,
    food => food.id,
    food => food.brand?.trim()
      ? `${food.brand.trim()} - ${food.name}`
      : food.name,
    food => food.calories ?? 0,
    food => food.image_url ?? null,
  );

  // Custom foods
  const customFoods = await trackerDb.getAllAsync(
    'SELECT local_id, name, calories, image_url FROM foods'
  );

  await insertFoods(
    'custom',
    customFoods,
    food => food.local_id,
    food => food.name,
    food => food.calories ?? 0,
    food => food.image_url ?? null,
  );

  console.log('Food search rebuild complete');

    await searchDb.runAsync(
        `INSERT OR REPLACE INTO food_search_metadata (key, value)
        VALUES ('catalogue_version', '1')`
    );
}



export async function searchFoods(searchDb, search = '', page = 1, limit = 30) {
    const offset = (page - 1) * limit;

    return await searchDb.getAllAsync(
        `SELECT *
        FROM food_search
        WHERE name LIKE ?
        ORDER BY
            is_favorite DESC,
            name COLLATE NOCASE
        LIMIT ? OFFSET ?`,
        `%${search}%`,
        limit,
        offset
    );
}

export async function addFavToSearchFoods(searchDb, foodId, source) {
    await searchDb.runAsync(
        `UPDATE food_search SET is_favorite = 1 WHERE food_id = ? AND source = ?`, foodId, source
    )
}

export async function deleteFavFromSearchFoods(searchDb, foodId, source) {
    await searchDb.runAsync(
        `UPDATE food_search SET is_favorite = 0 WHERE food_id = ? AND source = ?`, foodId, source
    )
}

export async function updateFoodInFoodSearch(searchDb, food) {
    await searchDb.runAsync(
        `UPDATE food_search SET 
            name = ?,
            calories = ?,
            image_url = ?
            WHERE food_id = ? AND source = ?
        `,
        food.name,
        food.calories,
        food.image_url,
        food.id, 
        food.source
    )
}
export async function addFoodToFoodSearch(searchDb, food) {
    await searchDb.runAsync(
        `INSERT INTO food_search (
            name, 
            calories,
            image_url,
            food_id,
            source
        ) VALUES (?, ?, ?, ?, ?)`,
         food.name,
         food.calories,
         food.imageUrl,
         String(food.id),
         "custom"

    )
}

export async function deleteFoodFromFoodSearch(searchDb, foodId, source) {
    await searchDb.runAsync(
        `DELETE FROM food_search
        WHERE food_id = ? AND source = ?`,
        foodId, source
    )
}
