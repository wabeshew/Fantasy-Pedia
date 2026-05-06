import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'fantasy.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const globalForDb = globalThis;
export const db =
  globalForDb.__fantasyPediaDb ?? new Database(DB_PATH);
if (!globalForDb.__fantasyPediaDb) {
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS creatures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      species TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      habitat TEXT NOT NULL DEFAULT '',
      ability TEXT NOT NULL DEFAULT '',
      favorite_food TEXT NOT NULL DEFAULT '',
      personality TEXT NOT NULL DEFAULT '',
      image_path TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_creatures_species ON creatures(species);
  `);
  globalForDb.__fantasyPediaDb = db;
}

const COLUMNS = [
  'name',
  'species',
  'description',
  'habitat',
  'ability',
  'favorite_food',
  'personality',
  'image_path',
];

export function listCreatures({ species } = {}) {
  if (species) {
    return db
      .prepare(
        `SELECT * FROM creatures WHERE species = ? ORDER BY datetime(created_at) DESC, id DESC`,
      )
      .all(species);
  }
  return db
    .prepare(`SELECT * FROM creatures ORDER BY datetime(created_at) DESC, id DESC`)
    .all();
}

export function listSpecies() {
  return db
    .prepare(
      `SELECT species, COUNT(*) AS count FROM creatures GROUP BY species ORDER BY species`,
    )
    .all();
}

export function getCreature(id) {
  return db.prepare(`SELECT * FROM creatures WHERE id = ?`).get(id);
}

export function createCreature(data) {
  const row = pickColumns(data);
  const stmt = db.prepare(
    `INSERT INTO creatures (${COLUMNS.join(', ')})
     VALUES (${COLUMNS.map((c) => `@${c}`).join(', ')})`,
  );
  const result = stmt.run(row);
  return getCreature(result.lastInsertRowid);
}

export function updateCreature(id, data) {
  const existing = getCreature(id);
  if (!existing) return null;
  const row = pickColumns({ ...existing, ...data });
  db.prepare(
    `UPDATE creatures
     SET ${COLUMNS.map((c) => `${c} = @${c}`).join(', ')},
         updated_at = datetime('now')
     WHERE id = @id`,
  ).run({ ...row, id });
  return getCreature(id);
}

export function deleteCreature(id) {
  return db.prepare(`DELETE FROM creatures WHERE id = ?`).run(id).changes > 0;
}

function pickColumns(data) {
  const row = {};
  for (const col of COLUMNS) {
    const value = data[col];
    row[col] = value == null ? '' : String(value);
  }
  if (!row.name) throw new Error('name は必須です');
  if (!row.species) throw new Error('species は必須です');
  return row;
}
