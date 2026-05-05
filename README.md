# Fantasy-Pedia

子供のためのファンタジー図鑑。ローカルホストで起動し、SQLite にデータを保存、画像は Gemini で生成します。

## 必要なもの

- Node.js 20 以上
- Gemini API キー (画像生成を使う場合): https://aistudio.google.com/apikey

## セットアップ

```bash
npm install
cp .env.example .env
# .env を編集して GEMINI_API_KEY をセット
```

## 起動

```bash
npm start
# 開発時 (自動再起動)
npm run dev
```

`http://localhost:3000` を開きます。

## サンプルデータの投入

```bash
npm run seed
```

`data/sample.csv` の内容を投入します (既にデータがある場合はスキップ)。

## ディレクトリ構成

```
src/
  server.js         Express サーバ
  db.js             SQLite (better-sqlite3) データ層
  lib/gemini.js     Gemini 画像生成
  lib/csv.js        CSV パーサ (日本語/英語ヘッダ対応)
  scripts/seed.js   サンプル投入
public/
  index.html        トップ (一覧 + 種族フィルタ)
  creature.html     詳細
  admin.html        管理画面 (フォーム + CSV アップロード)
  images/generated/ 生成された画像が保存される
data/
  fantasy.db        SQLite データベース (自動生成)
  sample.csv        サンプルCSV
```

## 画面

- `/` ファンタジーずかんトップ。種族でフィルタできるカード一覧
- `/creature.html?id=N` 各キャラの詳細
- `/admin.html` 管理画面
  - フォームから1件ずつ追加・編集・削除
  - 「画像をAIで生成」で Gemini で挿絵を生成
  - CSV アップロードで一括登録

## CSV フォーマット

ヘッダ行:

```
name,species,description,habitat,ability,favorite_food,personality,image_path
```

または日本語:

```
名前,種族,説明,生息地,特殊能力,好物,性格,画像
```

`name` と `species` は必須。`image_path` は省略可 (空のままで保存し、後で画像を生成可能)。

## API

| Method | Path | 説明 |
| --- | --- | --- |
| GET | `/api/creatures` | 一覧取得。`?species=` でフィルタ |
| GET | `/api/creatures/:id` | 1件取得 |
| POST | `/api/creatures` | 作成 |
| PUT | `/api/creatures/:id` | 更新 |
| DELETE | `/api/creatures/:id` | 削除 |
| POST | `/api/creatures/:id/image` | 既存キャラの画像を生成 |
| POST | `/api/generate-image` | 任意の項目で画像のみ生成 |
| POST | `/api/creatures/import` | `multipart/form-data` で CSV をアップロード |

## メモ

- 画像生成モデルは `.env` の `GEMINI_IMAGE_MODEL` で切替可 (デフォルト `gemini-2.5-flash-image`)。
- `data/fantasy.db` と `public/images/generated/` は `.gitignore` 済み。
