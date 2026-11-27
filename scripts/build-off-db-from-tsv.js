
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const Database = require('better-sqlite3');

const inputFile = process.argv[2];
const outputFile = process.argv[3] || 'openfoodfacts.db';
const limit = Number(process.argv[4]) || Infinity;

if (!inputFile || !fs.existsSync(inputFile)) {
    console.error('Please provide a valid TSV file.');
    process.exit(1);
}

const outputPath = path.resolve(outputFile);

const allowedCountries = [
    'en:czech-republic',
    // 'en:slovakia',
    // 'en:poland',
    // 'en:germany',
    // 'en:austria',
];

function getNumber(value) {
    if (value === undefined || value === '') return null;

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

function getText(value) {
    return typeof value === 'string'
        ? value.trim() || null
        : null;
}

function matchesCountry(product) {
    const countries = (product.countries_tags || '')
        .split(',')
        .map(country => country.trim());

    return countries.some(country =>
        allowedCountries.includes(country)
    );
}

function getCalories(product) {
    const kcal = getNumber(product['energy-kcal_100g']);

    if (kcal !== null) return kcal;

    const kj = getNumber(product.energy_100g);

    return kj !== null ? kj / 4.184 : null;
}

function getServing(product) {
    const name = getText(product.serving_size);
    const quantity = getNumber(product.serving_quantity);

    const grams = quantity > 0 &&
        /^\s*[\d.,]+\s*g\s*$/i.test(product.serving_size || '')
        ? quantity
        : null;

    return { name, grams };
}

async function buildDatabase() {
    if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
    }

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    const db = new Database(outputPath);

    db.pragma('journal_mode = DELETE');

    db.exec(`
        CREATE TABLE foods (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            barcode TEXT UNIQUE,
            name TEXT NOT NULL,
            brand TEXT,
            calories REAL,
            protein REAL,
            carbohydrates REAL,
            fat REAL,
            image_url TEXT,
            quantity TEXT,
            default_serving_name TEXT,
            default_serving_weight_grams REAL
        );

        CREATE INDEX idx_off_foods_name ON foods(name);
    `);

    const insertFood = db.prepare(`
        INSERT OR IGNORE INTO foods (
            barcode, name, brand, calories, protein,
            carbohydrates, fat, image_url, quantity,
            default_serving_name, default_serving_weight_grams
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const input = fs.createReadStream(inputFile);

    const lines = readline.createInterface({
        input,
        crlfDelay: Infinity,
    });

    let headers = null;
    let imported = 0;
    let skipped = 0;
    let malformed = 0;
    let matchingCountry = 0;
    let withoutBarcode = 0;
    let duplicates = 0;
    let count = 0;

    try {
        db.exec('BEGIN TRANSACTION');

        for await (const line of lines) {
            count++;
            if (!line.trim()) continue;

            if (!headers) {
                headers = line.split('\t').map(header =>
                    header.replace(/^\uFEFF/, '').trim()
                );
                continue;
            }

            const values = line.split('\t');

            if (values.length !== headers.length) {
                malformed++;
                continue;
            }

            const product = Object.fromEntries(
                headers.map((header, index) => [
                    header,
                    values[index]
                ])
            );

            if (!matchesCountry(product)) {
                skipped++;
                continue;
            }

            matchingCountry++;

            const barcode = getText(product.code);
            const name = getText(product.product_name);

            if (!barcode) withoutBarcode++;

            if (!name) {
                skipped++;
                continue;
            }

            const calories = getCalories(product);
            const protein = getNumber(product['proteins_100g']);
            const carbohydrates = getNumber(product['carbohydrates_100g']);
            const fat = getNumber(product['fat_100g']);

            // Keep only products with all four nutrition values.
            if ([calories, protein, carbohydrates, fat].some(
                value => value === null
            )) {
                skipped++;
                continue;
            }

            const serving = getServing(product);

            const result = insertFood.run(
                barcode,
                name,
                getText(product.brands),
                calories,
                protein,
                carbohydrates,
                fat,
                getText(product.image_url),
                getText(product.quantity),
                serving.name,
                serving.grams
            );

            if (result.changes > 0) {
                imported++;
            } else {
                duplicates++;
            }

            if (imported > 0 && imported % 1000 === 0) {
                console.log(`Imported: ${imported}`);
            }

            if (imported >= limit) break;
        }

        db.exec('COMMIT');

        console.log('\nOpen Food Facts database created!');
        console.log({
            imported,
            skipped,
            malformed,
            matchingCountry,
            withoutBarcode,
            duplicates,
            count,
            database: outputPath,
        });

    } catch (error) {
        db.exec('ROLLBACK');
        console.error('Import failed:', error);
        process.exitCode = 1;
    } finally {
        db.close();
    }
}

buildDatabase();
