import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { resolveHandle, isDID } from '../../src/utils/did-resolver.js';

const server = setupServer(
  http.get('https://bsky.social/xrpc/com.atproto.identity.resolveHandle', ({ request }) => {
    const url = new URL(request.url);
    const handle = url.searchParams.get('handle');

    if (handle === 'test.bsky.social') {
      return HttpResponse.json({ did: 'did:plc:testuser123' });
    }

    if (handle === 'alice.leaflet.pub') {
      return HttpResponse.json({ did: 'did:plc:aliceleaflet456' });
    }

    return new HttpResponse(JSON.stringify({ error: 'Handle not found' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  })
);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('isDID', () => {
  it('should return true for valid DID', () => {
    expect(isDID('did:plc:abc123')).toBe(true);
    expect(isDID('did:web:example.com')).toBe(true);
  });

  it('should return false for handles', () => {
    expect(isDID('user.bsky.social')).toBe(false);
    expect(isDID('alice.leaflet.pub')).toBe(false);
  });
});

describe('resolveHandle', () => {
  it('should resolve a valid handle to DID', async () => {
    const did = await resolveHandle('test.bsky.social');
    expect(did).toBe('did:plc:testuser123');
  });

  it('should resolve leaflet.pub handle to DID', async () => {
    const did = await resolveHandle('alice.leaflet.pub');
    expect(did).toBe('did:plc:aliceleaflet456');
  });

  it('should return DID as-is if already a DID', async () => {
    const did = await resolveHandle('did:plc:existing123');
    expect(did).toBe('did:plc:existing123');
  });

  it('should throw error for invalid handle', async () => {
    await expect(resolveHandle('nonexistent.handle')).rejects.toThrow(
      'Failed to resolve handle "nonexistent.handle"'
    );
  });
});
