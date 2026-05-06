import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCreature } from '@/lib/db';

export const dynamic = 'force-dynamic';

function Row({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </>
  );
}

export default async function CreatureDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const creature = getCreature(Number(id));
  if (!creature) notFound();

  return (
    <>
      <p>
        <Link href="/">← ずかんにもどる</Link>
      </p>
      <article className="detail">
        <div className="image">
          {creature.image_path ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={creature.image_path} alt={creature.name} />
          ) : (
            <span style={{ fontSize: '5rem' }}>🌟</span>
          )}
        </div>
        <div className="info">
          <h2>{creature.name}</h2>
          <span className="species-tag">{creature.species}</span>
          <p style={{ marginTop: '1rem', lineHeight: 1.7 }}>
            {creature.description || '（せつめいはまだないよ）'}
          </p>
          <dl>
            <Row label="生息地" value={creature.habitat} />
            <Row label="特殊能力" value={creature.ability} />
            <Row label="好物" value={creature.favorite_food} />
            <Row label="性格" value={creature.personality} />
          </dl>
        </div>
      </article>
    </>
  );
}
