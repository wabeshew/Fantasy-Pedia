const params = new URLSearchParams(location.search);
let activeSpecies = params.get('species') || '';

async function load() {
  const url = activeSpecies
    ? `/api/creatures?species=${encodeURIComponent(activeSpecies)}`
    : '/api/creatures';
  const res = await fetch(url);
  const data = await res.json();
  renderFilters(data.species);
  renderGrid(data.creatures);
}

function renderFilters(species) {
  const el = document.getElementById('filters');
  const total = species.reduce((s, x) => s + x.count, 0);
  const items = [{ species: '', count: total, label: 'ぜんぶ' }, ...species];
  el.innerHTML = items
    .map((s) => {
      const active = (activeSpecies || '') === s.species ? 'active' : '';
      const label = s.label ?? s.species;
      return `<button class="${active}" data-species="${escape(s.species)}">${escape(label)} (${s.count})</button>`;
    })
    .join('');
  el.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeSpecies = btn.dataset.species;
      const u = new URL(location.href);
      if (activeSpecies) u.searchParams.set('species', activeSpecies);
      else u.searchParams.delete('species');
      history.replaceState({}, '', u);
      load();
    });
  });
}

function renderGrid(creatures) {
  const grid = document.getElementById('grid');
  const empty = document.getElementById('empty');
  if (!creatures.length) {
    grid.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;
  grid.innerHTML = creatures
    .map(
      (c) => `
      <a class="card" href="/creature.html?id=${c.id}">
        <div class="thumb">
          ${c.image_path ? `<img src="${escape(c.image_path)}" alt="${escape(c.name)}">` : '🌟'}
        </div>
        <div class="body">
          <div class="name">${escape(c.name)}</div>
          <div class="species">${escape(c.species)}</div>
        </div>
      </a>`,
    )
    .join('');
}

function escape(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

load();
