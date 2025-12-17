import type { Formatter } from './types.js';
import type { LeafletDocumentWithMeta } from '../api/types.js';

/**
 * JSONフォーマッター
 * ドキュメントをJSON形式で出力する
 */
export class JsonFormatter implements Formatter {
  format(documents: LeafletDocumentWithMeta[]): string {
    return JSON.stringify(documents, null, 2);
  }
}
