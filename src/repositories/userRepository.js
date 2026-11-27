import * as Crypto from 'expo-crypto';
import { getDatabase } from '../database/database';
import calculateTargets from '../utils/nutritionCalculator';

export async function createUser(user) {
    const db = await getDatabase();
    const localId = Crypto.randomUUID();
    const now = new Date().toISOString();
    const targets = calculateTargets(user);

    await db.runAsync(
        `INSERT INTO users (
            local_id,
            server_id,
            name,
            weight,
            start_weight,
            activity_level,
            age,
            height,
            gender,
            goal,
            calories,
            carbs,
            protein,
            fat,
            created_at,
            updated_at
        ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `,
         localId,
         null,
         user.name,
         Number(user.weight),
         Number(user.weight),
         Number(user.activityLevel),
         Number(user.age),
         Number(user.height),
         user.gender,
         Number(user.goal),
         targets.calories,
         targets.carbs,
         targets.protein,
         targets.fat,
         now,
         now
    );

    return {
        local_id: localId,
        ...user,
        calories: targets.calories,
        carbs: targets.carbs,
        protein: targets.protein,
        fat: targets.fat,
        created_at: now,
        updated_at: now,
    };
}

export async function deleteUser(searchDb) {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM favorite_foods');
        await db.runAsync('DELETE FROM weight_progress');
        await db.runAsync('DELETE FROM users');

    await searchDb.runAsync(
        'UPDATE food_search SET is_favorite = 0'
    );
});
    
}

export async function getUser() {
    const db = await getDatabase();

    const user = await db.getFirstAsync(
        `SELECT * FROM users LIMIT 1`
    );

    return user ?? null;
}

export async function updateTargets(id, targets) {
    const db = await getDatabase();
    const now = new Date().toISOString();

    await db.runAsync(
        `UPDATE users SET
            calories = ?,
            carbs = ?,
            protein = ?,
            fat = ?,
            updated_at = ?
        WHERE local_id = ?`,
        targets.calories,
        targets.carbs,
        targets.protein,
        targets.fat,
        now,
        id
    )

    return await db.getFirstAsync(
        'SELECT * FROM users WHERE local_id = ?',
        id
    );
}

export async function updateUser(user) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const targets = calculateTargets(user);

    console.log(targets);

    await db.runAsync(
        `UPDATE users SET
            name = ?,
            weight = ?,
            start_weight = ?,
            activity_level = ?,
            age = ?,
            height = ?,
            gender = ?,
            goal = ?,
            calories = ?,
            carbs = ?,
            protein = ?,
            fat = ?,
            updated_at = ?
        WHERE local_id = ?`,
        user.name,
        Number(user.weight),
        Number(user.start_weight),
        Number(user.activity_level),
        Number(user.age),
        Number(user.height),
        user.gender,
        Number(user.goal),
        targets.calories,
        targets.carbs,
        targets.protein,
        targets.fat,
        now,
        user.local_id
    );

    return await db.getFirstAsync(
        'SELECT * FROM users WHERE local_id = ?',
        user.local_id
    );
}

export async function getWeightRecords() {
    const db = await getDatabase();
    return await db.getAllAsync(
        `SELECT * FROM weight_progress
        ORDER BY date ASC`
    )
}

export async function addWeighIn(weighIn) {
    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.runAsync(
        `INSERT OR REPLACE INTO weight_progress (
            weight,
            date,
            created_at,
            updated_at
        ) VALUES (?, ?, ?, ?)`,
         weighIn.weight,
         weighIn.date,
         now,
         now

    )
}

export async function deleteWeighIn(id) {
    const db = await getDatabase();

    await db.runAsync(
        `DELETE FROM weight_progress
        WHERE id = ?`,
        id
    )
}

export async function getLatestWeighIn() {
    const db = await getDatabase();
    return await db.getFirstAsync(
        `SELECT * FROM weight_progress
        ORDER BY date DESC`
    )
}