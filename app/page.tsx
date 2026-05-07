import Link from 'next/link';
import { listCreatures, listSpecies } from '@/lib/db';

export const dynamic = 'force-dynamic';

type SearchParams = { [key: string]: string | string[] | undefined };

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const speciesParam = params?.species;
  const activeSpecies = Array.isArray(speciesParam)
    ? speciesParam[0] ?? ''
    : speciesParam ?? '';
  const creatures = listCreatures(
    activeSpecies ? { species: activeSpecies } : {},
  );
  const species = listSpecies();
  const total = species.reduce((s, x) => s + x.count, 0);
  const filters = [
    { species: '', count: total, label: 'ぜんぶ' as const },
    ...species.map((s) => ({ ...s, label: s.species })),
  ];

  return (
    <>
      <div className="species-filter">
        {filters.map((f) => {
          const active = (activeSpecies || '') === f.species;
          const href = f.species
            ? `/?species=${encodeURIComponent(f.species)}`
            : '/';
          return (
            <Link
              key={f.species || 'all'}
              href={href}
              className={active ? 'active' : ''}
            >
              {f.label} ({f.count})
            </Link>
          );
        })}
      </div>

      {creatures.length === 0 ? (
        <div className="empty">
          まだなにもいません。<Link href="/admin">かんりがめん</Link>から
          ついかしてみよう。
        </div>
      ) : (
        <div className="grid">
          {creatures.map((c) => (
            <Link key={c.id} href={`/creature/${c.id}`} className="card">
              <div className="thumb">
                {c.image_path ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image_path} alt={c.name} />
                ) : (
                  '🌟'
                )}
              </div>
              <div className="body">
                <div className="name">{c.name}</div>
                <div className="species">{c.species}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
