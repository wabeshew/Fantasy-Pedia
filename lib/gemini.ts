import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { CreatureInput } from './db';

const IMAGE_DIR = path.resolve(process.cwd(), 'public', 'images', 'generated');

function ensureImageDir() {
  if (!fs.existsSync(IMAGE_DIR)) {
    fs.mkdirSync(IMAGE_DIR, { recursive: true });
  }
}

const STYLE_PROMPT =
  '子供向けのファンタジー図鑑のイラスト。やわらかな水彩画風で、明るくカラフル、優しい雰囲気。背景はシンプル。キャラクター全体が見えるように描いてください。';

export function buildPrompt(creature: Partial<CreatureInput>): string {
  const lines = [STYLE_PROMPT, '', '【描く対象】'];
  if (creature.name) lines.push(`名前: ${creature.name}`);
  if (creature.species) lines.push(`種族: ${creature.species}`);
  if (creature.description) lines.push(`特徴: ${creature.description}`);
  if (creature.habitat) lines.push(`生息地: ${creature.habitat}`);
  if (creature.ability) lines.push(`特殊能力: ${creature.ability}`);
  if (creature.personality) lines.push(`性格: ${creature.personality}`);
  if (creature.favorite_food) lines.push(`好物: ${creature.favorite_food}`);
  return lines.join('\n');
}

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ inlineData?: { data: string; mimeType?: string } }>;
    };
  }>;
};

export async function generateCreatureImage(
  creature: Partial<CreatureInput>,
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY が設定されていません。.env を作成してください。',
    );
  }

  const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
  const prompt = buildPrompt(creature);

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini API エラー (${res.status}): ${text}`);
  }

  const data = (await res.json()) as GeminiResponse;
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const inlinePart = parts.find((p) => p.inlineData?.data);
  if (!inlinePart?.inlineData) {
    throw new Error(
      `画像データが返却されませんでした: ${JSON.stringify(data).slice(0, 500)}`,
    );
  }

  ensureImageDir();
  const mimeType = inlinePart.inlineData.mimeType || 'image/png';
  const ext = mimeType.includes('jpeg') ? 'jpg' : 'png';
  const buf = Buffer.from(inlinePart.inlineData.data, 'base64');
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  const filePath = path.join(IMAGE_DIR, filename);
  fs.writeFileSync(filePath, buf);

  return `/images/generated/${filename}`;
}
