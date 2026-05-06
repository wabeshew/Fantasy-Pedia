'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const EMPTY = {
  name: '',
  species: '',
  description: '',
  habitat: '',
  ability: '',
  favorite_food: '',
  personality: '',
  image_path: '',
};

export default function AdminPage() {
  const [creatures, setCreatures] = useState([]);
  const [species, setSpecies] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [formMsg, setFormMsg] = useState(null);
  const [csvMsg, setCsvMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const csvInputRef = useRef(null);

  async function refresh() {
    const res = await fetch('/api/creatures');
    const data = await res.json();
    setCreatures(data.creatures);
    setSpecies(data.species);
  }

  useEffect(() => {
    refresh();
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY);
    setFormMsg(null);
  }

  async function startEdit(id) {
    const res = await fetch(`/api/creatures/${id}`);
    if (!res.ok) return;
    const c = await res.json();
    setEditingId(id);
    setForm({
      name: c.name ?? '',
      species: c.species ?? '',
      description: c.description ?? '',
      habitat: c.habitat ?? '',
      ability: c.ability ?? '',
      favorite_food: c.favorite_food ?? '',
      personality: c.personality ?? '',
      image_path: c.image_path ?? '',
    });
    setFormMsg(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function doDelete(id) {
    if (!confirm('ほんとうに削除しますか?')) return;
    const res = await fetch(`/api/creatures/${id}`, { method: 'DELETE' });
    if (res.ok) refresh();
  }

  async function onSubmit(e) {
    e.preventDefault();
    setFormMsg(null);
    setSubmitting(true);
    try {
      const url = editingId ? `/api/creatures/${editingId}` : '/api/creatures';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || '保存に失敗しました');
      setFormMsg({
        type: 'success',
        text: editingId ? '更新しました' : '追加しました',
      });
      resetForm();
      refresh();
    } catch (err) {
      setFormMsg({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function onGenerate() {
    setFormMsg({ type: '', text: '画像を生成しています…' });
    setGenerating(true);
    try {
      if (!form.name || !form.species) {
        throw new Error('なまえ と しゅぞく を入力してから生成してください');
      }
      let res;
      if (editingId) {
        res = await fetch(`/api/creatures/${editingId}/image`, {
          method: 'POST',
        });
      } else {
        res = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || '生成に失敗しました');
      const imagePath = json.image_path;
      update('image_path', imagePath);
      setFormMsg({ type: 'success', text: '画像を生成しました!' });
      if (editingId) refresh();
    } catch (err) {
      setFormMsg({ type: 'error', text: err.message });
    } finally {
      setGenerating(false);
    }
  }

  async function onCsvSubmit(e) {
    e.preventDefault();
    setCsvMsg(null);
    const file = csvInputRef.current?.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/creatures/import', {
      method: 'POST',
      body: fd,
    });
    const json = await res.json();
    if (!res.ok) {
      setCsvMsg({
        type: 'error',
        text: json.error || 'インポートに失敗しました',
      });
      return;
    }
    const errors = json.errors?.length ? `\n注意: ${json.errors.join(' / ')}` : '';
    setCsvMsg({
      type: json.errors?.length ? 'error' : 'success',
      text: `${json.imported} 件 とうろくしました。${errors}`,
    });
    if (csvInputRef.current) csvInputRef.current.value = '';
    refresh();
  }

  return (
    <>
      <section className="section">
        <h2>
          {editingId
            ? `「${form.name}」を編集`
            : 'あたらしいキャラクターを ついか'}
        </h2>
        <form className="creature-form" onSubmit={onSubmit}>
          <div className="row">
            <label>
              なまえ
              <input
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                required
                placeholder="例: ぴかりゅう"
              />
            </label>
            <label>
              しゅぞく
              <input
                value={form.species}
                onChange={(e) => update('species', e.target.value)}
                required
                placeholder="例: ドラゴン"
                list="species-list"
              />
              <datalist id="species-list">
                {species.map((s) => (
                  <option key={s.species} value={s.species} />
                ))}
              </datalist>
            </label>
          </div>
          <label>
            せつめい
            <textarea
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              rows={3}
              placeholder="特徴や見た目など"
            />
          </label>
          <div className="row">
            <label>
              すみか
              <input
                value={form.habitat}
                onChange={(e) => update('habitat', e.target.value)}
                placeholder="例: 雲のうえの城"
              />
            </label>
            <label>
              とくしゅのうりょく
              <input
                value={form.ability}
                onChange={(e) => update('ability', e.target.value)}
                placeholder="例: いなずまをだす"
              />
            </label>
          </div>
          <div className="row">
            <label>
              すきなたべもの
              <input
                value={form.favorite_food}
                onChange={(e) => update('favorite_food', e.target.value)}
                placeholder="例: にじいろのくだもの"
              />
            </label>
            <label>
              せいかく
              <input
                value={form.personality}
                onChange={(e) => update('personality', e.target.value)}
                placeholder="例: やさしくてゆうかん"
              />
            </label>
          </div>
          <label>
            がぞうのパス
            <input
              value={form.image_path}
              onChange={(e) => update('image_path', e.target.value)}
              placeholder="/images/generated/xxx.png または空でOK"
            />
          </label>
          <div className="button-row">
            <button type="submit" className="primary" disabled={submitting}>
              ほぞん
            </button>
            <button
              type="button"
              className="secondary"
              onClick={onGenerate}
              disabled={generating}
            >
              画像をAIで生成
            </button>
            {editingId && (
              <button
                type="button"
                className="secondary"
                onClick={resetForm}
              >
                キャンセル
              </button>
            )}
          </div>
          {formMsg && (
            <div
              className={
                formMsg.type ? `message ${formMsg.type}` : 'message'
              }
            >
              {formMsg.text}
            </div>
          )}
        </form>
      </section>

      <section className="section">
        <h2>CSV で まとめて とうろく</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          ヘッダー行に <code>name, species, description, habitat, ability,
          favorite_food, personality, image_path</code> (または日本語: 名前,
          種族, 説明, 生息地, 特殊能力, 好物, 性格, 画像) を指定。
          <code>name</code> と <code>species</code> は必須です。
        </p>
        <form onSubmit={onCsvSubmit}>
          <input
            ref={csvInputRef}
            type="file"
            name="file"
            accept=".csv,text/csv"
            required
          />
          <button type="submit" className="primary">
            アップロード
          </button>
        </form>
        {csvMsg && (
          <div
            className={csvMsg.type ? `message ${csvMsg.type}` : 'message'}
            style={{ whiteSpace: 'pre-wrap' }}
          >
            {csvMsg.text}
          </div>
        )}
      </section>

      <section className="section">
        <h2>とうろくずみ いちらん</h2>
        <table className="admin-table">
          <thead>
            <tr>
              <th></th>
              <th>なまえ</th>
              <th>しゅぞく</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {creatures.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{ textAlign: 'center', color: 'var(--muted)' }}
                >
                  まだとうろくがありません
                </td>
              </tr>
            ) : (
              creatures.map((c) => (
                <tr key={c.id}>
                  <td>
                    {c.image_path ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.image_path} alt="" />
                    ) : (
                      '🌟'
                    )}
                  </td>
                  <td>
                    <Link href={`/creature/${c.id}`}>{c.name}</Link>
                  </td>
                  <td>{c.species}</td>
                  <td>
                    <button
                      className="secondary"
                      onClick={() => startEdit(c.id)}
                    >
                      編集
                    </button>{' '}
                    <button
                      className="secondary"
                      onClick={() => doDelete(c.id)}
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </>
  );
}
