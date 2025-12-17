# leaflet-fetch

leaflet.pub の投稿を取得する CLI ツール

## 概要

[leaflet.pub](https://leaflet.pub/) は AT Protocol (Bluesky) ベースのブログ/パブリッシングプラットフォームです。このツールは、特定ユーザーの leaflet.pub 投稿を取得し、JSON または Markdown 形式で出力します。

## インストール

```bash
npm install
npm run build
```

## 使い方

### 基本的な使用方法

```bash
# ハンドルを指定して投稿を取得（JSON形式）
npx tsx src/index.ts fetch user.bsky.social

# DIDを直接指定することも可能
npx tsx src/index.ts fetch did:plc:xxxxx
```

### 出力形式の指定

```bash
# JSON形式（デフォルト）
npx tsx src/index.ts fetch user.bsky.social -f json

# Markdown形式
npx tsx src/index.ts fetch user.bsky.social -f markdown
```

### ファイルへの出力

```bash
# JSONファイルに出力
npx tsx src/index.ts fetch user.bsky.social -o posts.json

# Markdownファイルに出力
npx tsx src/index.ts fetch user.bsky.social -f markdown -o posts.md
```

### ヘルプ

```bash
npx tsx src/index.ts --help
npx tsx src/index.ts fetch --help
```

## コマンドオプション

```
Usage: leaflet-fetch fetch [options] <handle>

Arguments:
  handle                 ユーザーハンドル (例: user.bsky.social) または DID

Options:
  -f, --format <format>  出力形式: json または markdown (デフォルト: json)
  -o, --output <file>    ファイルに出力 (省略時は標準出力)
  -h, --help             ヘルプを表示
```

## 出力例

### JSON形式

```json
[
  {
    "uri": "at://did:plc:xxx/pub.leaflet.document/yyy",
    "cid": "bafyrei...",
    "document": {
      "$type": "pub.leaflet.document",
      "title": "記事タイトル",
      "author": "did:plc:xxx",
      "tags": ["tag1", "tag2"],
      "pages": [...]
    }
  }
]
```

### Markdown形式

```markdown
# 記事タイトル

**Author**: did:plc:xxx
**Published**: 2025/1/15
**Tags**: tag1, tag2

本文がここに出力されます...

---
*URI: at://did:plc:xxx/pub.leaflet.document/yyy*
```

## 開発

### テストの実行

```bash
npm test
```

### ビルド

```bash
npm run build
```

### 開発モードで実行

```bash
npm run dev -- fetch user.bsky.social
```

## 技術スタック

- TypeScript
- Node.js 18+
- Commander.js (CLI フレームワーク)
- Vitest (テストフレームワーク)

## API について

このツールは AT Protocol の公開 API を使用しています:

- `com.atproto.identity.resolveHandle` - ハンドルから DID への解決
- `com.atproto.repo.listRecords` - レコードの取得

認証は不要です。

## ライセンス

MIT
