# Leaflet.pub 投稿取得CLIツール 実装計画

## 概要

leaflet.pubの投稿を取得するCLIツールを新規作成する。

### 要件
- **取得対象**: 特定ユーザーの投稿（`pub.leaflet.document`）
- **ツール形式**: CLIツール
- **出力形式**: JSON と Markdown 両方に対応

### 技術スタック
**TypeScript (Node.js)** を採用
- AT Protocol公式エコシステムとの親和性
- 型安全性による開発効率
- 成熟したCLIフレームワーク（commander.js）

---

## プロジェクト構造

```
leaflet_post_fetcher/
├── docs/
│   └── plan.md                    # この計画書
├── src/
│   ├── index.ts                   # CLIエントリポイント
│   ├── cli/
│   │   └── commands/
│   │       └── fetch.ts           # fetchコマンド実装
│   ├── api/
│   │   ├── atproto.ts             # AT Protocol API クライアント
│   │   └── types.ts               # API型定義
│   ├── formatters/
│   │   ├── json.ts                # JSON出力フォーマッター
│   │   └── markdown.ts            # Markdown出力フォーマッター
│   └── utils/
│       ├── did-resolver.ts        # Handle -> DID 変換
│       └── pagination.ts          # ページネーション処理
├── tests/
│   └── unit/
│       ├── did-resolver.test.ts
│       ├── json-formatter.test.ts
│       └── markdown-formatter.test.ts
├── package.json
├── tsconfig.json
├── vitest.config.ts
└── .gitignore
```

---

## CLIインターフェース

```bash
leaflet-fetch fetch <handle> [options]

Arguments:
  handle                User handle (e.g., user.bsky.social) or DID

Options:
  -f, --format <format> Output format: json | markdown (default: json)
  -o, --output <file>   Output to file instead of stdout
  -h, --help            Show help

Examples:
  leaflet-fetch fetch alice.bsky.social
  leaflet-fetch fetch alice.bsky.social -f markdown
  leaflet-fetch fetch alice.bsky.social -f markdown -o posts.md
```

---

## 技術詳細

### AT Protocol API

**Handle解決**:
```
GET https://bsky.social/xrpc/com.atproto.identity.resolveHandle?handle={handle}
```

**レコード取得**:
```
GET https://bsky.social/xrpc/com.atproto.repo.listRecords?repo={did}&collection=pub.leaflet.document
```

### pub.leaflet.document 構造

```typescript
interface LeafletDocument {
  $type: 'pub.leaflet.document';
  title: string;           // 必須
  author: string;          // 必須
  pages: LeafletPage[];    // 必須 - ブロックベースコンテンツ
  description?: string;
  publishedAt?: string;
  publication?: string;    // AT-URI参照
  tags?: string[];
}
```

---

## 参考情報

- [GitHub: hyperlink-academy/leaflet](https://github.com/hyperlink-academy/leaflet)
- [Leaflet Manual](https://about.leaflet.pub/)
- [ATProto Experiments - Leaflet](https://atproto.leaflet.pub/3lpqbxpesa224)
- [AT Protocol Lexicon Guide](https://atproto.com/guides/lexicon)
