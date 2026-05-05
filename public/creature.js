const id = new URLSearchParams(location.search).get('id');

async function load() {
  if (!id) {
    document.getElementById('detail').textContent = 'IDが指定されていません';
    return;
  }
  const res = await fetch(`/api/creatures/${id}`);
  if (!res.ok) {
    document.getElementById('detail').textContent = '見つかりませんでした';
    return;
  }
  const c = await res.json();
  document.getElementById('detail').innerHTML = `
    <article class="detail">
      <div class="image">
        ${c.image_path ? `<img src="${esc(c.image_path)}" alt="${esc(c.name)}">` : '<span style="font-size:5rem">🌟</span>'}
      </div>
      <div class="info">
        <h2>${esc(c.name)}</h2>
        <span class="species-tag">${esc(c.species)}</span>
        <p style="margin-top:1rem; line-height:1.7;">${esc(c.description) || '（せつめいはまだないよ）'}</p>
        <dl>
          ${row('生息地', c.habitat)}
          ${row('特殊能力', c.ability)}
          ${row('好物', c.favorite_food)}
          ${row('性格', c.personality)}
        </dl>
      </div>
    </article>
  `;
}

function row(label, value) {
  if (!value) return '';
  return `<dt>${esc(label)}</dt><dd>${esc(value)}</dd>`;
}

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

load();
