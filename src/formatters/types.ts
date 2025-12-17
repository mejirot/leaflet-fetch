import type { LeafletDocumentWithMeta } from '../api/types.js';

/**
 * フォーマッターインターフェース
 */
export interface Formatter {
  format(documents: LeafletDocumentWithMeta[]): string;
}
