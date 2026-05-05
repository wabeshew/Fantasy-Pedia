const form = document.getElementById('creature-form');
const submitBtn = document.getElementById('submit-btn');
const generateBtn = document.getElementById('generate-btn');
const resetBtn = document.getElementById('reset-btn');
const formTitle = document.getElementById('form-title');
const formMsg = document.getElementById('form-message');
const csvForm = document.getElementById('csv-form');
const csvMsg = document.getElementById('csv-message');
const list = document.getElementById('admin-list');
const speciesList = document.getElementById('species-list');

let editingId = null;

async function refresh() {
  const res = await fetch('/api/creatures');
  const data = await res.json();
  speciesList.innerHTML = data.species
    .map((s) => `<option value="${esc(s.species)}">`)
    .join('');
  if (!data.creatures.length) {
    list.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--muted);">まだとうろくがありません</td></tr>`;
    return;
  }
  list.innerHTML = data.creatures
    .map(
      (c) => `
      <tr>
        <td>${c.image_path ? `<img src="${esc(c.image_path)}" alt="">` : '🌟'}</td>
        <td><a href="/creature.html?id=${c.id}">${esc(c.name)}</a></td>
        <td>${esc(c.species)}</td>
        <td>
          <button class="secondary" data-edit="${c.id}">編集</button>
          <button class="secondary" data-delete="${c.id}">削除</button>
        </td>
      </tr>`,
    )
    .join('');
  list.querySelectorAll('[data-edit]').forEach((b) =>
    b.addEventListener('click', () => startEdit(Number(b.dataset.edit))),
  );
  list.querySelectorAll('[data-delete]').forEach((b) =>
    b.addEventListener('click', () => doDelete(Number(b.dataset.delete))),
  );
}

async function startEdit(id) {
  const res = await fetch(`/api/creatures/${id}`);
  if (!res.ok) return;
  const c = await res.json();
  editingId = id;
  formTitle.textContent = `「${c.name}」を編集`;
  resetBtn.hidden = false;
  for (const [k, v] of Object.entries(c)) {
    if (form.elements[k]) form.elements[k].value = v ?? '';
  }
  form.elements.id.value = id;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

resetBtn.addEventListener('click', () => resetForm());

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'あたらしいキャラクターを ついか';
  resetBtn.hidden = true;
  setMessage(formMsg, '');
}

async function doDelete(id) {
  if (!confirm('ほんとうに削除しますか?')) return;
  const res = await fetch(`/api/creatures/${id}`, { method: 'DELETE' });
  if (res.ok) refresh();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMessage(formMsg, '');
  const data = Object.fromEntries(new FormData(form));
  delete data.id;
  const url = editingId ? `/api/creatures/${editingId}` : '/api/creatures';
  const method = editingId ? 'PUT' : 'POST';
  submitBtn.disabled = true;
  try {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error((await res.json()).error || '保存に失敗しました');
    setMessage(formMsg, editingId ? '更新しました' : '追加しました', 'success');
    resetForm();
    refresh();
  } catch (err) {
    setMessage(formMsg, err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

generateBtn.addEventListener('click', async () => {
  setMessage(formMsg, '画像を生成しています…');
  generateBtn.disabled = true;
  try {
    const data = Object.fromEntries(new FormData(form));
    if (!data.name || !data.species) {
      throw new Error('なまえ と しゅぞく を入力してから生成してください');
    }
    let res;
    if (editingId) {
      res = await fetch(`/api/creatures/${editingId}/image`, { method: 'POST' });
    } else {
      res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    }
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || '生成に失敗しました');
    const imagePath = json.image_path ?? json.image_path;
    form.elements.image_path.value = imagePath;
    setMessage(formMsg, '画像を生成しました!', 'success');
    if (editingId) refresh();
  } catch (err) {
    setMessage(formMsg, err.message, 'error');
  } finally {
    generateBtn.disabled = false;
  }
});

csvForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  setMessage(csvMsg, '');
  const fd = new FormData(csvForm);
  const res = await fetch('/api/creatures/import', { method: 'POST', body: fd });
  const json = await res.json();
  if (!res.ok) {
    setMessage(csvMsg, json.error || 'インポートに失敗しました', 'error');
    return;
  }
  const errors = json.errors?.length ? `\n注意: ${json.errors.join(' / ')}` : '';
  setMessage(
    csvMsg,
    `${json.imported} 件 とうろくしました。${errors}`,
    json.errors?.length ? 'error' : 'success',
  );
  csvForm.reset();
  refresh();
});

function setMessage(el, text, type) {
  el.className = type ? `message ${type}` : '';
  el.textContent = text;
}

function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

refresh();
