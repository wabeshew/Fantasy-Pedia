import { NextResponse } from 'next/server';
import { getCreature, updateCreature, deleteCreature } from '@/lib/db';
import type { CreatureInput } from '@/lib/db';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  const creature = getCreature(Number(id));
  if (!creature) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  return NextResponse.json(creature);
}

export async function PUT(req: Request, { params }: RouteContext) {
  try {
    const { id } = await params;
    const body = (await req.json()) as Partial<CreatureInput>;
    const creature = updateCreature(Number(id), body ?? {});
    if (!creature) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
    return NextResponse.json(creature);
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 400 },
    );
  }
}

export async function DELETE(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  const ok = deleteCreature(Number(id));
  if (!ok) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
