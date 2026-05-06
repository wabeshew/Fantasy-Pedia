import { NextResponse } from 'next/server';
import { getCreature, updateCreature, deleteCreature } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  const { id } = await params;
  const creature = getCreature(Number(id));
  if (!creature) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  return NextResponse.json(creature);
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const creature = updateCreature(Number(id), body ?? {});
    if (!creature) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }
    return NextResponse.json(creature);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const ok = deleteCreature(Number(id));
  if (!ok) {
    return NextResponse.json({ error: 'not found' }, { status: 404 });
  }
  return new NextResponse(null, { status: 204 });
}
