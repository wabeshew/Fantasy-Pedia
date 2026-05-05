import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCreature, listCreatures } from '../db.js';
import { parseCreatureCsv } from '../lib/csv.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const csvPath = path.resolve(__dirname, '..', '..', 'data', 'sample.csv');

if (listCreatures().length > 0) {
  console.log('既にデータがあるためシードはスキップします。');
  process.exit(0);
}

const text = fs.readFileSync(csvPath, 'utf-8');
const { rows, errors } = parseCreatureCsv(text);
for (const row of rows) {
  createCreature(row);
}
console.log(`${rows.length} 件をシードしました。`);
if (errors.length) console.log('警告:', errors);
