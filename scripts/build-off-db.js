
const fs = require('fs');
const path = require('path');
const readline = require('readline');
const zlib = require('zlib');
const Database = require('better-sqlite3');

const inputFile = process.argv[2];
const outputFile = process.argv[3] || 'openfoodfacts.db';

if (!inputFile || !fs.existsSync(inputFile)) {
    console.error('Please provide a valid Open Food Facts JSONL file.');
    process.exit(1);
}

const outputPath = path.resolve(outputFile);

function getNumber(value) {
    if (value === null || value === undefined || value === '') {
        return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

function getText(value) {
    if (typeof value === 'string') return value.trim();

    if (Array.isArray(value)) {
        return value.find(item => typeof item === 'string' && item.trim())?.trim() ?? null;
    }

    return null;
}

function getCalories(nutriments) {
    const kcal = getNumber(nutriments['energy-kcal_100g']);

    if (kcal !== null) return kcal;

    // Fallback: energy_100g is normally in kJ.
    const kj = getNumber(nutriments['energy_100g']);

    return kj !== null ? kj / 4.184 : null;
}

function getServing(product) {
    const name = getText(product.serving_size);

    const quantity = getNumber(product.serving_quantity);
    const unit = product.serving_quantity_unit?.toLowerCase();

    // Only store grams, not millilitres.
    const grams = unit === 'g' && quantity > 0
        ? quantity
        : null;

    return {
        name,
        grams,
    };
}

function matchesCountry(product) {
    const countries = product.countries_tags ?? [];

    return countries.some(country =>
        ['en:czech-republic', 'en:slovakia', 'en:poland', 'en:germany', 'en:austria'].includes(country)
    );
}

function getProductImage(product) {
    if (!product.code) return null;

    const frontImages = product.images?.selected?.front;

    if (!frontImages) return null;

    const language = frontImages.en
        ? 'en'
        : Object.keys(frontImages)[0];

    const image = frontImages[language];

    if (!image?.rev) return null;

    // Pad barcode to 13 digits
    const barcode = String(product.code).padStart(13, '0');

    // Split barcode into directory groups
    const folder =
        `${barcode.slice(0, 3)}/` +
        `${barcode.slice(3, 6)}/` +
        `${barcode.slice(6, 9)}/` +
        `${barcode.slice(9)}`;

    return `https://images.openfoodfacts.org/images/products/${folder}/front_${language}.${image.rev}.400.jpg`;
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
            barcode,
            name,
            brand,
            calories,
            protein,
            carbohydrates,
            fat,
            image_url,
            quantity,
            default_serving_name,
            default_serving_weight_grams
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const inputStream = fs.createReadStream(inputFile);

    const stream = inputFile.toLowerCase().endsWith('.gz')
        ? inputStream.pipe(zlib.createGunzip())
        : inputStream;

    const lines = readline.createInterface({
        input: stream,
        crlfDelay: Infinity,
    });

    let imported = 0;
    let skipped = 0;
    let malformed = 0;
    let  count = 0;

    let withoutBarcode = 0;
    let withBarcode = 0;
    let withoutName = 0;

    try {
        db.exec('BEGIN TRANSACTION');

        for await (const line of lines) {

            // if(count >= 500) {
            //     break;
            // }

            if (!line.trim()) continue;

            let product;

            try {
                product = JSON.parse(line);

            } catch {
                malformed++;
                continue;
            }

            if (!matchesCountry(product)) {
                skipped++;
                continue;
            }

            const barcode = getText(product.code);
            const name = getText(product.product_name);
            const nutriments = product.nutriments ?? {};
            const brands = getText(product.brands);

            if (!barcode) {
                withoutBarcode++;

                if (withoutBarcode <= 10) {
                    console.log('Product without barcode:', name);
                }
            } else {
                withBarcode++;
            }

            if (!name) {
                withoutName++;
            }

            if (!name && !brands) {
                skipped++;
                continue;
            }

            const calories = getCalories(nutriments);
            const protein = getNumber(nutriments['proteins_100g']);
            const carbohydrates = getNumber(nutriments['carbohydrates_100g']);
            const fat = getNumber(nutriments['fat_100g']);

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
                getText(brands),
                calories,
                protein,
                carbohydrates,
                fat,
                getProductImage(product),
                getText(product.quantity),
                serving.name,
                serving.grams
            );

            if (result.changes > 0) {
                imported++;
                count++;
            }

            if (imported % 100 === 0) {
                console.log(`Imported: ${imported}`);
            }

            
        }

        db.exec('COMMIT');

        console.log('\nOpen Food Facts database created!');
        console.log(`Imported: ${imported}`);
        console.log(`Skipped: ${skipped}`);
        console.log(`Malformed lines: ${malformed}`);
        console.log(`Database: ${outputPath}`);

        console.log({
            withoutBarcode,
            withBarcode,
            withoutName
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
