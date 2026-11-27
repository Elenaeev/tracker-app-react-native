const fs = require('fs');
const path = require('path');
const readline = require('readline');
const zlib = require('zlib');
const Database = require('better-sqlite3');

const inputFile = process.argv[2];

if (!inputFile || !fs.existsSync(inputFile)) {
    console.error('Please provide a valid Open Food Facts JSONL file.');
    process.exit(1);
}

function getText(value) {
    if (typeof value === 'string') return value.trim();

    if (Array.isArray(value)) {
        return value.find(item => typeof item === 'string' && item.trim())?.trim() ?? null;
    }

    return null;
}

async function analyze() {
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

        for await (const line of lines) {

            if (!line.trim()) continue;

            let product;

            try {
                product = JSON.parse(line);

            } catch {
                malformed++;
                continue;
            }

            const barcode = getText(product.code);

            if (!barcode) {
                withoutBarcode++;
            } else {
                withBarcode++;
            }

            count++;

            if (count % 10000 === 0) {
                console.log(`Count: ${count}, Without Barcode: ${withoutBarcode}, With Barcode: ${withBarcode}, Malformed: ${malformed}`);
            }

            
        }

        db.exec('COMMIT');

        console.log({
            withoutBarcode,
            withBarcode,
            withoutName
        });

    } catch (error) {
        console.error('Import failed:', error);
        process.exitCode = 1;
    } 
}

analyze();
