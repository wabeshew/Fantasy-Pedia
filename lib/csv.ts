import { parse } from 'csv-parse/sync';
import type { CreatureInput } from './db';

const COLUMN_ALIASES: Record<string, keyof CreatureInput> = {
  name: 'name',
  名前: 'name',
  なまえ: 'name',
  species: 'species',
  種族: 'species',
  しゅぞく: 'species',
  description: 'description',
  説明: 'description',
  せつめい: 'description',
  habitat: 'habitat',
  生息地: 'habitat',
  すみか: 'habitat',
  ability: 'ability',
  特殊能力: 'ability',
  能力: 'ability',
  favorite_food: 'favorite_food',
  好物: 'favorite_food',
  すきなたべもの: 'favorite_food',
  personality: 'personality',
  性格: 'personality',
  せいかく: 'personality',
  image_path: 'image_path',
  画像: 'image_path',
};

export type CsvParseResult = {
  rows: CreatureInput[];
  errors: string[];
};

export function parseCreatureCsv(text: string): CsvParseResult {
  const records = parse(text, {
    columns: (header: string[]) =>
      header.map((h) => COLUMN_ALIASES[h.trim()] ?? h.trim()),
    skip_empty_lines: true,
    trim: true,
  }) as Array<Record<string, string | undefined>>;

  const errors: string[] = [];
  const rows: CreatureInput[] = [];
  records.forEach((rec, idx) => {
    if (!rec.name || !rec.species) {
      errors.push(`${idx + 2} 行目: name と species は必須です`);
      return;
    }
    rows.push({
      name: rec.name,
      species: rec.species,
      description: rec.description ?? '',
      habitat: rec.habitat ?? '',
      ability: rec.ability ?? '',
      favorite_food: rec.favorite_food ?? '',
      personality: rec.personality ?? '',
      image_path: rec.image_path ?? '',
    });
  });
  return { rows, errors };
}
