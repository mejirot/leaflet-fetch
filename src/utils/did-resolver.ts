import type { ResolveHandleResponse } from '../api/types.js';

const BSKY_PUBLIC_API = 'https://bsky.social/xrpc';

/**
 * DIDかどうかを判定する
 */
export function isDID(identifier: string): boolean {
  return identifier.startsWith('did:');
}

/**
 * ユーザーハンドルをDIDに解決する
 * @param handle - ユーザーハンドル (例: "user.bsky.social")
 * @returns DID文字列
 * @throws ハンドル解決に失敗した場合
 */
export async function resolveHandle(handle: string): Promise<string> {
  // すでにDIDの場合はそのまま返す
  if (isDID(handle)) {
    return handle;
  }

  const url = `${BSKY_PUBLIC_API}/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(handle)}`;

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Unknown error');
    throw new Error(`Failed to resolve handle "${handle}": ${response.status} ${errorText}`);
  }

  const data = (await response.json()) as ResolveHandleResponse;

  if (!data.did) {
    throw new Error(`Invalid response: missing DID for handle "${handle}"`);
  }

  return data.did;
}
