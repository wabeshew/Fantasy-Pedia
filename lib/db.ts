import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

export type Creature = {
  id: number;
  name: string;
  species: string;
  description: string;
  habitat: string;
  ability: string;
  favorite_food: string;
  personality: string;
  image_path: string;
  created_at: string;
  updated_at: string;
};

export type CreatureInput = {
  name: string;
  species: string;
  description?: string;
  habitat?: string;
  ability?: string;
  favorite_food?: string;
  personality?: string;
  image_path?: string;
};

export type SpeciesCount = { species: string; count: number };

declare global {
  // eslint-disable-next-line no-var
  var __fantasyPediaDb: Database.Database | undefined;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'fantasy.db');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export const db: Database.Database =
  globalThis.__fantasyPediaDb ?? new Database(DB_PATH, { timeout: 10000 });

if (!globalThis.__fantasyPediaDb) {
  try {
    db.pragma('journal_mode = WAL');
  } catch {
    // Another process may be initializing concurrently — safe to ignore.
  }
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
  globalThis.__fantasyPediaDb = db;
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
] as const;

type ColumnRow = Record<(typeof COLUMNS)[number], string>;

export function listCreatures(opts: { species?: string } = {}): Creature[] {
  if (opts.species) {
    return db
      .prepare(
        `SELECT * FROM creatures WHERE species = ? ORDER BY datetime(created_at) DESC, id DESC`,
      )
      .all(opts.species) as Creature[];
  }
  return db
    .prepare(`SELECT * FROM creatures ORDER BY datetime(created_at) DESC, id DESC`)
    .all() as Creature[];
}

export function listSpecies(): SpeciesCount[] {
  return db
    .prepare(
      `SELECT species, COUNT(*) AS count FROM creatures GROUP BY species ORDER BY species`,
    )
    .all() as SpeciesCount[];
}

export function getCreature(id: number): Creature | undefined {
  return db.prepare(`SELECT * FROM creatures WHERE id = ?`).get(id) as
    | Creature
    | undefined;
}

export function createCreature(data: Partial<CreatureInput>): Creature {
  const row = pickColumns(data);
  const stmt = db.prepare(
    `INSERT INTO creatures (${COLUMNS.join(', ')})
     VALUES (${COLUMNS.map((c) => `@${c}`).join(', ')})`,
  );
  const result = stmt.run(row);
  return getCreature(Number(result.lastInsertRowid))!;
}

export function updateCreature(
  id: number,
  data: Partial<CreatureInput>,
): Creature | null {
  const existing = getCreature(id);
  if (!existing) return null;
  const row = pickColumns({ ...existing, ...data });
  db.prepare(
    `UPDATE creatures
     SET ${COLUMNS.map((c) => `${c} = @${c}`).join(', ')},
         updated_at = datetime('now')
     WHERE id = @id`,
  ).run({ ...row, id });
  return getCreature(id)!;
}

export function deleteCreature(id: number): boolean {
  return db.prepare(`DELETE FROM creatures WHERE id = ?`).run(id).changes > 0;
}

function pickColumns(data: Partial<CreatureInput> & Record<string, unknown>): ColumnRow {
  const row = {} as ColumnRow;
  for (const col of COLUMNS) {
    const value = (data as Record<string, unknown>)[col];
    row[col] = value == null ? '' : String(value);
  }
  if (!row.name) throw new Error('name は必須です');
  if (!row.species) throw new Error('species は必須です');
  row.image_path = validateImagePath(row.image_path);
  return row;
}

// image_path is rendered as <img src="..."> on the client. Only allow empty
// or a relative path under /images/ to prevent data:/javascript: schemes,
// external URLs, and path traversal.
function validateImagePath(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (!trimmed.startsWith('/images/')) {
    throw new Error('image_path は /images/ で始まる相対パスのみ指定できます');
  }
  if (trimmed.includes('\\')) {
    throw new Error('image_path に不正な文字が含まれています');
  }
  const normalized = path.posix.normalize(trimmed);
  if (!normalized.startsWith('/images/')) {
    throw new Error('image_path に不正なパスが指定されました');
  }
  return normalized;
}
