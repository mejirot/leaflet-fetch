import type { ListRecordsResponse, LeafletDocument, ATProtoRecord } from './types.js';

const BSKY_PUBLIC_API = 'https://bsky.social/xrpc';

export interface ListRecordsOptions {
  limit?: number;
  cursor?: string;
}

/**
 * AT Protocol の listRecords API を呼び出す
 * @param repo - DID または ハンドル
 * @param collection - コレクション名 (例: "pub.leaflet.document")
 * @param options - ページネーションオプション
 */
export async function listRecords<T>(
  repo: string,
  collection: string,
  options?: ListRecordsOptions
): Promise<ListRecordsResponse<T>> {
  const params = new URLSearchParams({
    repo,
    collection,
    limit: String(options?.limit ?? 50),
  });

  if (options?.cursor) {
    params.set('cursor', options.cursor);
  }

  const url = `${BSKY_PUBLIC_API}/com.atproto.repo.listRecords?${params}`;

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to fetch records: ${response.status} ${errorText}`);
  }

  return response.json() as Promise<ListRecordsResponse<T>>;
}

/**
 * Leaflet ドキュメントを取得する
 * @param repo - DID または ハンドル
 * @param options - ページネーションオプション
 */
export async function listLeafletDocuments(
  repo: string,
  options?: ListRecordsOptions
): Promise<ListRecordsResponse<LeafletDocument>> {
  return listRecords<LeafletDocument>(repo, 'pub.leaflet.document', options);
}

/**
 * 全てのレコードを取得する（ページネーション対応）
 * @param repo - DID または ハンドル
 * @param collection - コレクション名
 */
export async function fetchAllRecords<T>(
  repo: string,
  collection: string
): Promise<ATProtoRecord<T>[]> {
  const allRecords: ATProtoRecord<T>[] = [];
  let cursor: string | undefined;

  do {
    const response = await listRecords<T>(repo, collection, { cursor });
    allRecords.push(...response.records);
    cursor = response.cursor;
  } while (cursor);

  return allRecords;
}

/**
 * 全ての Leaflet ドキュメントを取得する
 * @param repo - DID または ハンドル
 */
export async function fetchAllLeafletDocuments(
  repo: string
): Promise<ATProtoRecord<LeafletDocument>[]> {
  return fetchAllRecords<LeafletDocument>(repo, 'pub.leaflet.document');
}
