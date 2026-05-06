import { NextResponse } from 'next/server';
import { generateCreatureImage } from '@/lib/gemini';
import type { CreatureInput } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<CreatureInput>;
    const imagePath = await generateCreatureImage(body ?? {});
    return NextResponse.json({ image_path: imagePath });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    );
  }
}
