import { NextResponse } from 'next/server';
import { getCreature, updateCreature } from '@/lib/db';
import { generateCreatureImage } from '@/lib/gemini';

export const dynamic = 'force-dynamic';

export async function POST(_req, { params }) {
  try {
    const { id } = await params;
    const creature = getCreature(Number(id));
    if (!creature) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
    const imagePath = await generateCreatureImage(creature);
    const updated = updateCreature(creature.id, { image_path: imagePath });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
