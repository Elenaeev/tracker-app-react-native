import * as Crypto from 'expo-crypto';
import { getDatabase } from '../database/database';

export async function CreateFoodRecord(foodRecord, user_id) {
    const db = await getDatabase();
    const localId = Crypto.randomUUID();
    const now = new Date().toISOString();

    console.log(foodRecord.source);

    await db.runAsync(
        `INSERT INTO food_records (
            local_id,
            user_id,
            food_id,
            source,
            date,
            quantity,
            type,
            updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
         localId,
         user_id,
         foodRecord.foodId,
         foodRecord.source,
         foodRecord.date,
         Number(foodRecord.quantity),
         foodRecord.type,
         now
    )
}

export async function updateFoodRecord(foodRecord) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    console.log(foodRecord);

    await db.runAsync(
        `UPDATE food_records SET
            food_id = ?,
            source = ?,
            date = ?,
            quantity = ?,
            type = ?,
            updated_at = ?
            WHERE local_id = ?
        `,
         foodRecord.foodId,
         foodRecord.source,
         foodRecord.date,
         Number(foodRecord.quantity),
         foodRecord.type,
         now,
         foodRecord.local_id
    )
}


export async function GetFoodRecordsByDate(date, usdaDb, openfoodfactsDb) {
    const db = await getDatabase();

    const rows = await db.getAllAsync(
        `SELECT *
         FROM food_records
         WHERE date = ?
         AND deleted_at IS NULL`,
        date
    );

    const results = await Promise.all(
        rows.map(async (row) => {
            let food = null;


            console.log(row);

            if (row.source == 'usda') {
                food = await usdaDb.getFirstAsync(
                    `SELECT
                        name,
                        calories,
                        protein,
                        carbohydrates,
                        fat
                     FROM foods
                     WHERE fdc_id = ?`,
                    row.food_id
                );
            } else if (row.source == 'off') {
                food = await openfoodfactsDb.getFirstAsync(
                    `SELECT
                        name,
                        calories,
                        protein,
                        carbohydrates,
                        fat
                     FROM foods
                     WHERE id = ?`,
                    row.food_id
                );
            } else {
                food = await db.getFirstAsync(
                    `SELECT
                        name,
                        calories,
                        protein,
                        carbohydrates,
                        fat
                     FROM foods
                     WHERE local_id = ?`,
                    row.food_id
                );
            }

            return {
                ...row,
                food: food ?? {
                    name: 'Unknown food',
                    calories: 0,
                    protein: 0,
                    carbohydrates: 0,
                    fat: 0,
                },
            };
        })
    );

    return results;
}

export async function GetFoodRecordById(openFoodFactsDb, usdaDb, localId) {
    const db = await getDatabase();


    const fr = await db.getFirstAsync(
        `SELECT * FROM food_records
        WHERE local_id = ? AND deleted_at IS NULL`,
        localId
    )

    let food;
    if(fr.source ==  "usda") {
        food = await usdaDb.getFirstAsync(
            `SELECT * FROM foods
            WHERE fdc_id = ?`,
            fr.food_id
        )
    } else if(fr.source ==  "off") {
        food = await openFoodFactsDb.getFirstAsync(
            `SELECT * FROM foods
            WHERE id = ?`,
            fr.food_id
        )
    } else {
        food = await db.getFirstAsync(
            `SELECT * FROM foods
            WHERE local_id = ?`,
            fr.food_id
        )
    }

    if(!food) {
        food = {
            name: 'Unknown food',
            calories: 0,
            protein: 0,
            carbohydrates: 0,
            fat: 0,
        }
    }

    return {
        ...fr,
        food
    };
}

export async function DeleteFoodRecord(localId) {
    const db = await getDatabase();

    // await db.runAsync(
    //     `DELETE FROM food_records
    //     WHERE local_id = ?`,
    //     localId
    // );

    await db.runAsync(
        `UPDATE food_records
        SET deleted_at = ?
        WHERE local_id = ?`,
        new Date().toISOString(),
        localId
    )
}