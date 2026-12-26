# 一人麻雀

五月祭・駒場祭用

## 技術スタック

- **フロントエンド**: Solid 2 (SPA) + TanStack Router
- **API**: Hono
- **スタイリング**: TailwindCSS + DaisyUI
- **デプロイ**: Cloudflare Workers (SPA と API を 1 つの Worker で配信)
- **データベース**: Cloudflare D1 (SQLite), Drizzle ORM
- **認証**: Better-Auth (anonymous login)

## 構成

```
apps/web/       Solid の SPA
apps/server/    Hono の API (/api/*)。wrangler.jsonc、D1 のスキーマとマイグレーションもここ
packages/core/  和了・点数・向聴などの純粋な計算
proxy/          mahjong.utcode.net から本体 Worker への中継
```

## 開発

```bash
cp .env.example apps/server/.dev.vars
bun install
bun dev
```

## マイグレーション

### ローカル

```bash
cd apps/server
bun drizzle-kit generate --name <migration_name>
bun drizzle-kit migrate
```

### Better-Auth

```bash
bunx auth generate --output ./apps/server/src/db/auth-schema.ts --adapter drizzle --dialect sqlite
```

### リモート (Production)

main への push で GitHub Actions がデプロイ前に適用する。手で当てるときは以下。

```bash
cd apps/server
bun wrangler d1 migrations apply hitori-mahjong-db --remote
```

### Preview

PR の Preview は本番とは別の D1 (`hitori-mahjong-preview-db`) を使う。GitHub Actions が Preview を作る前にマイグレーションを当てる。手で当てるときは以下。

```bash
cd apps/server
bun wrangler d1 migrations apply hitori-mahjong-preview-db --remote --config wrangler.preview-migrations.jsonc
```

## 牌山の seed

`apps/server/scripts/seed-haiyama.sql` は開発・検証用の牌山データです。D1 ではトランザクション文が使えないため、`BEGIN` / `COMMIT` は含めていません。

```bash
cd apps/server
bun wrangler d1 execute hitori-mahjong-db --remote --file scripts/seed-haiyama.sql
```

## 清一色クイズの seed

`apps/server/scripts/seed-chinitsu.sql` は清一色クイズの問題です。`scripts/generate-seed-chinitsu.ts` で生成します。生成は乱数のシードが固定なので、何度実行しても同じ問題になります。`INSERT OR IGNORE` なので、すでに入っている環境に流しても重複しません。

```bash
cd apps/server
bun scripts/generate-seed-chinitsu.ts > scripts/seed-chinitsu.sql
bun wrangler d1 execute hitori-mahjong-db --remote --file scripts/seed-chinitsu.sql
```
