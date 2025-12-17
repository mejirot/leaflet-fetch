import { describe, it, expect } from 'vitest';
import { JsonFormatter } from '../../src/formatters/json.js';
import type { LeafletDocumentWithMeta } from '../../src/api/types.js';

describe('JsonFormatter', () => {
  const formatter = new JsonFormatter();

  it('should format documents as JSON', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Test Document',
          author: 'did:plc:test',
          pages: [
            {
              $type: 'pub.leaflet.pages.linearDocument',
              blocks: [{ type: 'text', value: 'Hello World' }],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);
    const parsed = JSON.parse(output);

    expect(parsed).toHaveLength(1);
    expect(parsed[0].uri).toBe('at://did:plc:test/pub.leaflet.document/1');
    expect(parsed[0].document.title).toBe('Test Document');
  });

  it('should format empty array', () => {
    const output = formatter.format([]);
    const parsed = JSON.parse(output);

    expect(parsed).toHaveLength(0);
  });

  it('should format multiple documents', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Document 1',
          author: 'did:plc:test',
          pages: [],
        },
      },
      {
        uri: 'at://did:plc:test/pub.leaflet.document/2',
        cid: 'cid2',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Document 2',
          author: 'did:plc:test',
          pages: [],
          tags: ['tag1', 'tag2'],
        },
      },
    ];

    const output = formatter.format(documents);
    const parsed = JSON.parse(output);

    expect(parsed).toHaveLength(2);
    expect(parsed[0].document.title).toBe('Document 1');
    expect(parsed[1].document.title).toBe('Document 2');
    expect(parsed[1].document.tags).toEqual(['tag1', 'tag2']);
  });

  it('should produce valid indented JSON', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Test',
          author: 'did:plc:test',
          pages: [],
        },
      },
    ];

    const output = formatter.format(documents);

    // インデントがあることを確認
    expect(output).toContain('\n');
    expect(output).toContain('  ');
  });
});
