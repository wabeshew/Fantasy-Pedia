# Fantasy-Pedia

子供のためのファンタジー図鑑。Next.js (App Router) + SQLite で動くローカルアプリで、画像は Gemini で生成します。

## 必要なもの

- Node.js 20 以上
- Gemini API キー (画像生成を使う場合): https://aistudio.google.com/apikey

## セットアップ

```bash
npm install
cp .env.example .env       # GEMINI_API_KEY を記入
npm run seed               # サンプル5件投入 (任意)
```

## 起動

```bash
# 開発モード (HMR)
npm run dev

# 本番ビルド & 起動
npm run build
npm start
```

`http://localhost:3000` を開きます。

## ディレクトリ構成

```
app/
  layout.jsx                 全体レイアウト
  page.jsx                   トップ (一覧 + 種族フィルタ)
  creature/[id]/page.jsx     詳細ページ
  admin/page.jsx             管理画面 (クライアントコンポーネント)
  api/
    creatures/route.js              GET 一覧 / POST 作成
    creatures/[id]/route.js         GET / PUT / DELETE
    creatures/[id]/image/route.js   POST 既存キャラの画像生成
    creatures/import/route.js       POST CSV 一括登録
    generate-image/route.js         POST 画像のみ生成
  globals.css
lib/
  db.js                better-sqlite3 データ層
  gemini.js            Gemini 画像生成
  csv.js               CSV パーサ (日本語/英語ヘッダ対応)
public/
  images/generated/    生成された画像 (自動作成)
data/
  fantasy.db           SQLite (自動生成)
  sample.csv           サンプルCSV
scripts/
  seed.js              サンプル投入
```

## 画面

- `/` トップ。種族フィルタ付きカード一覧 (サーバコンポーネントで DB から直接取得)
- `/creature/[id]` 各キャラの詳細
- `/admin` 管理画面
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

## メモ

- 画像生成モデルは `.env` の `GEMINI_IMAGE_MODEL` で切替可 (デフォルト `gemini-2.5-flash-image`)。
- `data/fantasy.db` と `public/images/generated/` は `.gitignore` 済み。
- `better-sqlite3` はネイティブモジュールなので `next.config.mjs` の `serverExternalPackages` で除外設定済み。
