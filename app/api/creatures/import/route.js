import { NextResponse } from 'next/server';
import { createCreature } from '@/lib/db';
import { parseCreatureCsv } from '@/lib/csv';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { error: 'CSV ファイルが必要です' },
        { status: 400 },
      );
    }
    const text = Buffer.from(await file.arrayBuffer()).toString('utf-8');
    const { rows, errors } = parseCreatureCsv(text);
    const created = [];
    for (const row of rows) {
      try {
        created.push(createCreature(row));
      } catch (err) {
        errors.push(`${row.name}: ${err.message}`);
      }
    }
    return NextResponse.json({
      imported: created.length,
      errors,
      creatures: created,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
