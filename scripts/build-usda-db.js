
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const { chain } = require('stream-chain');
const { parser } = require('stream-json');
const { pick } = require('stream-json/filters/Pick');
const { streamArray } = require('stream-json/streamers/StreamArray');

const inputFile = process.argv[2];
const outputFile = process.argv[3] || 'usda.db';

if (!inputFile || !fs.existsSync(inputFile)) {
  console.error('Please provide a valid USDA JSON file path.');
  process.exit(1);
}

const outputPath = path.resolve(outputFile);

// Remove an old database so we can rebuild it.
if (fs.existsSync(outputPath)) {
  fs.unlinkSync(outputPath);
}

const db = new Database(outputPath);

db.pragma('journal_mode = DELETE');

db.exec(`
  CREATE TABLE foods (
    fdc_id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT,

    calories REAL NOT NULL,
    protein REAL NOT NULL,
    carbohydrates REAL NOT NULL,
    fat REAL NOT NULL,

    default_serving_name TEXT,
    default_serving_weight_grams REAL
  );

  CREATE INDEX idx_usda_foods_name
  ON foods(name);
`);

const insertFood = db.prepare(`
  INSERT INTO foods (
    fdc_id,
    name,
    category,
    calories,
    protein,
    carbohydrates,
    fat,
    default_serving_name,
    default_serving_weight_grams
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

function getNutrient(food, nutrientNumber) {
  const nutrient = food.foodNutrients.find(
    item => item.nutrient?.number === nutrientNumber
  );

  return nutrient?.amount ?? null;
}

function getDefaultServing(food) {
  const portion = food.foodPortions?.find(
    item =>
      Number.isFinite(item.gramWeight) &&
      item.gramWeight > 0
  );

  if (!portion) {
    return {
      name: null,
      grams: null,
    };
  }

  const amount = portion.amount ?? 1;
  const unit = portion.measureUnit?.name;

  let name = portion.modifier || 'serving';

  if (unit && unit.toLowerCase() !== 'undetermined') {
    name = `${amount} ${unit}`;

    if (portion.modifier) {
      name += ` (${portion.modifier})`;
    }
  }

  return {
    name,
    grams: portion.gramWeight,
  };
}

async function buildDatabase() {
  let count = 0;

  try {
    db.exec('BEGIN TRANSACTION');

    const jsonStream = chain([
      fs.createReadStream(inputFile),
      parser(),
      pick({ filter: 'SRLegacyFoods' }),
      streamArray(),
    ]);

    for await (const { value: food } of jsonStream) {
      const serving = getDefaultServing(food);

      insertFood.run(
        food.fdcId,
        food.description,
        food.foodCategory?.description ?? null,
        getNutrient(food, '208'), // Calories (kcal)
        getNutrient(food, '203'), // Protein
        getNutrient(food, '205'), // Carbohydrates
        getNutrient(food, '204'), // Fat
        serving.name,
        serving.grams
      );

      count++;
    }

    db.exec('COMMIT');

    console.log('USDA database created successfully!');
    console.log(`Foods imported: ${count}`);
    console.log(`Database: ${outputPath}`);
  } catch (error) {
    db.exec('ROLLBACK');
    console.error('Import failed:', error);
    process.exitCode = 1;
  } finally {
    db.close();
  }
}

buildDatabase();
