
export async function searchUsdaFoods(db, search, limit = 30) {
    const query = search.trim();

    if (!query) return [];

    return await db.getAllAsync(
        `SELECT
        fdc_id,
        name,
        category,
        calories,
        protein,
        carbohydrates,
        fat,
        default_serving_name,
        default_serving_weight_grams
        FROM foods
        WHERE name LIKE ?
        ORDER BY name COLLATE NOCASE
        LIMIT ?`,
        `%${query}%`,
        limit
    );
}

export async function getAll(db, search = "", page = 1, limit = 30) {
    const offset = (page - 1) * limit;

    console.log(page);
    const query = search.trim();
    if (!query) return [];
    console.log("Before SQL");
    const results = await db.getAllAsync(
        `SELECT *
         FROM foods
         WHERE name LIKE ?
         ORDER BY name COLLATE NOCASE
         LIMIT ? OFFSET ?`,
         `%${query}%`,
        limit,
        offset
    );
    console.log("After SQL:", results.length);
    return results;
}

export async function getById(db, id) {
    return db.getFirstAsync(
        `SELECT * FROM foods
        WHERE fdc_id = ?`,
        id
    )
}