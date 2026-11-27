
import * as Crypto from 'expo-crypto';
import { getDatabase } from '../database/database';
import { text } from '@fortawesome/fontawesome-svg-core';

async function checkBarcode(openFoodFactsDb, barcode, comapareId) {
	const dbFood = await getFoodByBarcode(barcode, openFoodFactsDb);
	console.log((comapareId && (dbFood && dbFood.id && dbFood.id != comapareId)) || (dbFood && comapareId));
	if(dbFood) {
		if(comapareId && dbFood.id && comapareId == dbFood.id) {
			return;
		}
		throw new Error('Barcode repeated');
	}
}

export async function createFood(openFoodFactsDb, food, userId) {
	const db = await getDatabase();
	const localId = Crypto.randomUUID();
	const now = new Date().toISOString();

	if(food.barcode) {
		await checkBarcode(openFoodFactsDb, food.barcode);
	}
	

	await db.runAsync(
		`INSERT INTO foods (
		local_id,
		user_id,
		name,
		calories,
		protein,
		carbohydrates,
		fat,
		default_serving_name,
		default_serving_weight_grams,
		image_url,
		barcode,
		updated_at
		) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		localId,
		userId,
		food.name,
		Number(food.calories || 0),
		Number(food.protein || 0),
		Number(food.carbohydrates || 0),
		Number(food.fat || 0),
		food.defaultServingName || null,
		food.defaultServingWeightGrams == null
		? null
		: Number(food.defaultServingWeightGrams),
		food.imageUrl || null,
		food.barcode || null,
		now
	);

	return { ...food, localId, userId, now };
}

export async function updateFood(openFoodFactsDb, food) {
	const db = await getDatabase();
	const now = new Date().toISOString();

	if(food.barcode) {
		await checkBarcode(openFoodFactsDb, food.barcode, food.local_id);
	}

	await db.runAsync(
		`UPDATE foods SET
			name = ?,
			calories = ?,
			protein = ?,
			carbohydrates = ?,
			fat = ?,
			default_serving_name = ?,
			default_serving_weight_grams = ?,
			image_url = ?,
			barcode = ?,
			updated_at = ?
		WHERE local_id = ?`,
		food.name,
		Number(food.calories || 0),
		Number(food.protein || 0),
		Number(food.carbohydrates || 0),
		Number(food.fat || 0),
		food.default_serving_name || null,
		food.default_serving_weight_grams == null
		? null
		: Number(food.default_serving_weight_grams),
		food.image_url || null,
		food.barcode || null,
		now,
		food.local_id
	);

	return { ...food, now, source: 'custom' };
}


export async function getFoods() {
	const db = await getDatabase();

	return db.getAllAsync(
		`SELECT * FROM foods
		WHERE deleted_at IS NULL
		ORDER BY name COLLATE NOCASE ASC`
	);
}

export async function getFoodById(id, openFoodFactsDb, usdaDb, source) {
	const db = await getDatabase();

	let food;

	if((openFoodFactsDb || usdaDb) && source && (source == "usda" || source == "off")) {
		if(source == "usda") {
			food = await usdaDb.getFirstAsync(
				`SELECT * FROM foods
				WHERE fdc_id = ?`,
				id
			);
			return food && {...food, source: source, id: food.fdc_id};
		} else if(source == "off") {
			console.log("getFoodById", id);
			food = await openFoodFactsDb.getFirstAsync(
				`SELECT * FROM foods
				WHERE id = ?`,
				id
			);
			console.log("getFoodById", id);
			return food && {...food, source: source, id: food.id, name: food.brand ? `${food.brand} - ${food.name}` : food.name};
		}
	} else {
		food = await db.getFirstAsync(
			`SELECT * FROM foods
			WHERE local_id = ?`,
			id
		);

		return food && {...food, source: source, id: food.local_id};
	}

}

export async function getFoodByBarcode(barcode, openFoodFactsDb) {
	const db = await getDatabase();

	let f = await db.getFirstAsync(
		`SELECT * FROM foods
		WHERE barcode = ? AND deleted_at IS NULL`,
		barcode
	);

	if(!f) {
		f = await openFoodFactsDb.getFirstAsync(
			`SELECT * FROM foods
			WHERE barcode = ?`,
			barcode
		);

		
		return f && {...f, source: "off", id: f.id, name: f.brand ? `${f.brand} - ${f.name}` : f.name};
	}

	return f && {...f, source: "custom", id: f.local_id};
}

export async function makeFavourite(foodId, source) {
	const db = await getDatabase();

	db.runAsync(
		`INSERT INTO favorite_foods (
			food_id, 
			source,
			created_at
		) VALUES (?, ?, ?)`,
		 String(foodId),
		 source,
		 (new Date()).toISOString()
	)
}

export async function deleteFavourite(foodId) {
	const db = await getDatabase();

	await db.runAsync(
		`DELETE FROM favorite_foods
		WHERE food_id = ?`,
		foodId
	)
}

export async function getFavoriteFood() {
	const db = await getDatabase();
	const rows = await db.getAllAsync(
		`SELECT food_id FROM favorite_foods`
	)

	return rows.map(row => row.food_id);
}

export async function isFoodFavorite(foodId) {
	const db = await getDatabase();

	const food = await db.getFirstAsync(
		`SELECT * FROM favorite_foods WHERE food_id = ?`,
		foodId
	)

	return food != null;
}

export async function deleteFood(localId) {
    const db = await getDatabase();

  // await db.runAsync(
  //   `DELETE FROM foods
  //    WHERE local_id = ? AND user_id = ?`,
  //   localId,
  //   userId
  // );

	await db.runAsync(
		`UPDATE foods
		SET deleted_at = ?
        WHERE local_id = ?`,
		new Date().toISOString(),
		localId
	)
}
