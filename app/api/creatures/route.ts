import { NextResponse } from 'next/server';
import { listCreatures, listSpecies, createCreature } from '@/lib/db';
import type { CreatureInput } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const species = searchParams.get('species') || undefined;
  return NextResponse.json({
    creatures: listCreatures({ species }),
    species: listSpecies(),
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<CreatureInput>;
    const creature = createCreature(body ?? {});
    return NextResponse.json(creature, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 400 },
    );
  }
}
