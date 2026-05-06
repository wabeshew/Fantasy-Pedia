import { NextResponse } from 'next/server';
import { generateCreatureImage } from '@/lib/gemini';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const imagePath = await generateCreatureImage(body ?? {});
    return NextResponse.json({ image_path: imagePath });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
