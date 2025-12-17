/**
 * AT Protocol API レスポンス型定義
 */

/** AT Protocol レコードのラッパー */
export interface ATProtoRecord<T> {
  uri: string;
  cid: string;
  value: T;
}

/** listRecords API のレスポンス */
export interface ListRecordsResponse<T> {
  cursor?: string;
  records: ATProtoRecord<T>[];
}

/** resolveHandle API のレスポンス */
export interface ResolveHandleResponse {
  did: string;
}

/**
 * Leaflet Document 型定義
 * lexicon: pub.leaflet.document
 *
 * 実際のAPIレスポンス構造に基づく
 */

/** リッチテキストのファセット（装飾情報） */
export interface RichTextFacet {
  index: {
    byteStart: number;
    byteEnd: number;
  };
  features: Array<{
    $type: string;
    [key: string]: unknown;
  }>;
}

/** 内部ブロック: テキスト */
export interface InnerTextBlock {
  $type: 'pub.leaflet.blocks.text';
  plaintext: string;
  facets?: RichTextFacet[];
}

/** 内部ブロック: ヘッダー */
export interface InnerHeaderBlock {
  $type: 'pub.leaflet.blocks.header';
  plaintext: string;
  level: number;
  facets?: RichTextFacet[];
}

/** 内部ブロック: 画像 */
export interface InnerImageBlock {
  $type: 'pub.leaflet.blocks.image';
  image: {
    $type: 'blob';
    ref: {
      $link: string;
    };
    mimeType: string;
    size: number;
  };
  alt?: string;
}

/** 内部ブロック: コード */
export interface InnerCodeBlock {
  $type: 'pub.leaflet.blocks.code';
  code: string;
  language?: string;
}

/** 内部ブロック: 引用 */
export interface InnerQuoteBlock {
  $type: 'pub.leaflet.blocks.quote';
  plaintext: string;
  facets?: RichTextFacet[];
}

/** 内部ブロック: 区切り線 */
export interface InnerDividerBlock {
  $type: 'pub.leaflet.blocks.divider';
}

/** 内部ブロック: リストアイテム（実際のAPI構造） */
export interface ListItemContent {
  $type: 'pub.leaflet.blocks.text';
  plaintext: string;
  facets?: RichTextFacet[];
}

export interface ListItemReal {
  $type: 'pub.leaflet.blocks.unorderedList#listItem' | 'pub.leaflet.blocks.orderedList#listItem';
  content: ListItemContent;
  children?: ListItemReal[];
}

/** 旧形式のリストアイテム（テスト互換性） */
export interface ListItem {
  text: string;
  facets?: RichTextFacet[];
  children?: ListItem[];
}

/** 内部ブロック: 順序なしリスト */
export interface InnerUnorderedListBlock {
  $type: 'pub.leaflet.blocks.unorderedList';
  children?: ListItemReal[];
  items?: ListItem[];  // 旧形式互換
}

/** 内部ブロック: 順序ありリスト */
export interface InnerOrderedListBlock {
  $type: 'pub.leaflet.blocks.orderedList';
  children?: ListItemReal[];
  items?: ListItem[];  // 旧形式互換
}

/** 内部ブロックのユニオン型 */
export type InnerBlock =
  | InnerTextBlock
  | InnerHeaderBlock
  | InnerImageBlock
  | InnerCodeBlock
  | InnerQuoteBlock
  | InnerDividerBlock
  | InnerUnorderedListBlock
  | InnerOrderedListBlock
  | { $type: string; [key: string]: unknown };

/** ブロックラッパー */
export interface BlockWrapper {
  $type: 'pub.leaflet.pages.linearDocument#block';
  block: InnerBlock;
  alignment?: string;
}

/** ページ（リニアドキュメント） */
export interface LinearDocumentPage {
  $type: 'pub.leaflet.pages.linearDocument';
  id: string;
  blocks: BlockWrapper[];
}

/** ページのユニオン型 */
export type LeafletPage = LinearDocumentPage | { $type: string; [key: string]: unknown };

/** Leaflet ドキュメント本体 */
export interface LeafletDocument {
  $type: 'pub.leaflet.document';
  title: string;
  author: string;
  pages: LeafletPage[];
  description?: string;
  publishedAt?: string;
  publication?: string;
  tags?: string[];
  postRef?: {
    uri: string;
    cid: string;
  };
}

/** フォーマッター出力用のドキュメント型（メタデータ付き） */
export interface LeafletDocumentWithMeta {
  uri: string;
  cid: string;
  document: LeafletDocument;
}

// 後方互換性のための旧型定義（テスト用）
export interface TextBlock {
  type: 'text';
  value: string;
  facets?: RichTextFacet[];
}

export interface HeadingBlock {
  type: 'heading';
  value: string;
  level: number;
}

export interface ImageBlock {
  type: 'image';
  blob?: unknown;
  alt?: string;
}

export interface CodeBlock {
  type: 'code';
  value: string;
  language?: string;
}

export interface QuoteBlock {
  type: 'quote';
  value: string;
  facets?: RichTextFacet[];
}

export interface UnorderedListBlock {
  type: 'unorderedList';
  items: { value: string; facets?: RichTextFacet[] }[];
}

export interface OrderedListBlock {
  type: 'orderedList';
  items: { value: string; facets?: RichTextFacet[] }[];
}

export interface DividerBlock {
  type: 'divider';
}

export type LeafletBlock =
  | TextBlock
  | HeadingBlock
  | UnorderedListBlock
  | OrderedListBlock
  | ImageBlock
  | CodeBlock
  | QuoteBlock
  | DividerBlock
  | { type: string; [key: string]: unknown };
