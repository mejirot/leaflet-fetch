import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import {
  listRecords,
  listLeafletDocuments,
  fetchAllRecords,
} from '../../src/api/atproto.js';
import type { LeafletDocument } from '../../src/api/types.js';

const mockDocument1: LeafletDocument = {
  $type: 'pub.leaflet.document',
  title: 'Test Document 1',
  author: 'did:plc:testuser123',
  pages: [
    {
      $type: 'pub.leaflet.pages.linearDocument',
      blocks: [
        { type: 'text', value: 'Hello World' },
      ],
    },
  ],
  publishedAt: '2024-01-01T00:00:00Z',
};

const mockDocument2: LeafletDocument = {
  $type: 'pub.leaflet.document',
  title: 'Test Document 2',
  author: 'did:plc:testuser123',
  pages: [
    {
      $type: 'pub.leaflet.pages.linearDocument',
      blocks: [
        { type: 'heading', value: 'Chapter 1', level: 1 },
        { type: 'text', value: 'Content here' },
      ],
    },
  ],
  tags: ['test', 'example'],
};

const server = setupServer(
  http.get('https://bsky.social/xrpc/com.atproto.repo.listRecords', ({ request }) => {
    const url = new URL(request.url);
    const repo = url.searchParams.get('repo');
    const collection = url.searchParams.get('collection');
    const cursor = url.searchParams.get('cursor');

    if (repo === 'did:plc:testuser123' && collection === 'pub.leaflet.document') {
      // ページネーションテスト用
      if (!cursor) {
        return HttpResponse.json({
          records: [
            { uri: 'at://did:plc:testuser123/pub.leaflet.document/1', cid: 'cid1', value: mockDocument1 },
          ],
          cursor: 'page2',
        });
      } else if (cursor === 'page2') {
        return HttpResponse.json({
          records: [
            { uri: 'at://did:plc:testuser123/pub.leaflet.document/2', cid: 'cid2', value: mockDocument2 },
          ],
          // cursor なし = 最後のページ
        });
      }
    }

    if (repo === 'did:plc:emptyuser' && collection === 'pub.leaflet.document') {
      return HttpResponse.json({
        records: [],
      });
    }

    return new HttpResponse(JSON.stringify({ error: 'Not found' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('listRecords', () => {
  it('should fetch records from API', async () => {
    const response = await listRecords<LeafletDocument>(
      'did:plc:testuser123',
      'pub.leaflet.document'
    );

    expect(response.records).toHaveLength(1);
    expect(response.records[0].value.title).toBe('Test Document 1');
    expect(response.cursor).toBe('page2');
  });

  it('should return empty records for user with no documents', async () => {
    const response = await listRecords<LeafletDocument>(
      'did:plc:emptyuser',
      'pub.leaflet.document'
    );

    expect(response.records).toHaveLength(0);
    expect(response.cursor).toBeUndefined();
  });

  it('should throw error for invalid repo', async () => {
    await expect(
      listRecords<LeafletDocument>('invalid:repo', 'pub.leaflet.document')
    ).rejects.toThrow('Failed to fetch records');
  });
});

describe('listLeafletDocuments', () => {
  it('should fetch leaflet documents', async () => {
    const response = await listLeafletDocuments('did:plc:testuser123');

    expect(response.records).toHaveLength(1);
    expect(response.records[0].value.$type).toBe('pub.leaflet.document');
  });
});

describe('fetchAllRecords', () => {
  it('should fetch all records with pagination', async () => {
    const records = await fetchAllRecords<LeafletDocument>(
      'did:plc:testuser123',
      'pub.leaflet.document'
    );

    expect(records).toHaveLength(2);
    expect(records[0].value.title).toBe('Test Document 1');
    expect(records[1].value.title).toBe('Test Document 2');
  });

  it('should return empty array for user with no documents', async () => {
    const records = await fetchAllRecords<LeafletDocument>(
      'did:plc:emptyuser',
      'pub.leaflet.document'
    );

    expect(records).toHaveLength(0);
  });
});
