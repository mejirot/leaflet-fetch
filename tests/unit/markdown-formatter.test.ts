import { describe, it, expect } from 'vitest';
import { MarkdownFormatter } from '../../src/formatters/markdown.js';
import type { LeafletDocumentWithMeta } from '../../src/api/types.js';

describe('MarkdownFormatter', () => {
  const formatter = new MarkdownFormatter();

  it('should format basic document', () => {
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
              id: 'page1',
              blocks: [
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.text',
                    plaintext: 'Hello World',
                    facets: [],
                  },
                },
              ],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('# Test Document');
    expect(output).toContain('**Author**: did:plc:test');
    expect(output).toContain('Hello World');
    expect(output).toContain('*URI: at://did:plc:test/pub.leaflet.document/1*');
  });

  it('should format document with metadata', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Full Document',
          author: 'did:plc:test',
          publishedAt: '2024-01-15T10:00:00Z',
          description: 'This is a test document',
          tags: ['test', 'example'],
          pages: [],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('**Published**:');
    expect(output).toContain('**Tags**: test, example');
    expect(output).toContain('> This is a test document');
  });

  it('should format header blocks', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Document',
          author: 'did:plc:test',
          pages: [
            {
              $type: 'pub.leaflet.pages.linearDocument',
              id: 'page1',
              blocks: [
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.header',
                    plaintext: 'Chapter 1',
                    level: 1,
                    facets: [],
                  },
                },
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.header',
                    plaintext: 'Section 1.1',
                    level: 2,
                    facets: [],
                  },
                },
              ],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('## Chapter 1');
    expect(output).toContain('### Section 1.1');
  });

  it('should format code blocks', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Code',
          author: 'did:plc:test',
          pages: [
            {
              $type: 'pub.leaflet.pages.linearDocument',
              id: 'page1',
              blocks: [
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.code',
                    code: 'console.log("hello");',
                    language: 'javascript',
                  },
                },
              ],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('```javascript');
    expect(output).toContain('console.log("hello");');
    expect(output).toContain('```');
  });

  it('should format quote blocks', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Quotes',
          author: 'did:plc:test',
          pages: [
            {
              $type: 'pub.leaflet.pages.linearDocument',
              id: 'page1',
              blocks: [
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.quote',
                    plaintext: 'This is a quote',
                    facets: [],
                  },
                },
              ],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('> This is a quote');
  });

  it('should format divider blocks', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Dividers',
          author: 'did:plc:test',
          pages: [
            {
              $type: 'pub.leaflet.pages.linearDocument',
              id: 'page1',
              blocks: [
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.text',
                    plaintext: 'Before',
                    facets: [],
                  },
                },
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.divider',
                  },
                },
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.text',
                    plaintext: 'After',
                    facets: [],
                  },
                },
              ],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('Before');
    expect(output).toContain('---');
    expect(output).toContain('After');
  });

  it('should separate multiple documents with divider', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'First',
          author: 'did:plc:test',
          pages: [],
        },
      },
      {
        uri: 'at://did:plc:test/pub.leaflet.document/2',
        cid: 'cid2',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Second',
          author: 'did:plc:test',
          pages: [],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('# First');
    expect(output).toContain('# Second');
    // ドキュメント間の区切り
    expect(output.split('\n\n---\n\n').length).toBeGreaterThan(1);
  });

  it('should format empty documents array', () => {
    const output = formatter.format([]);
    expect(output).toBe('');
  });

  it('should format unordered list blocks', () => {
    const documents: LeafletDocumentWithMeta[] = [
      {
        uri: 'at://did:plc:test/pub.leaflet.document/1',
        cid: 'cid1',
        document: {
          $type: 'pub.leaflet.document',
          title: 'Lists',
          author: 'did:plc:test',
          pages: [
            {
              $type: 'pub.leaflet.pages.linearDocument',
              id: 'page1',
              blocks: [
                {
                  $type: 'pub.leaflet.pages.linearDocument#block',
                  block: {
                    $type: 'pub.leaflet.blocks.unorderedList',
                    items: [
                      { text: 'Item A' },
                      { text: 'Item B' },
                    ],
                  },
                },
              ],
            },
          ],
        },
      },
    ];

    const output = formatter.format(documents);

    expect(output).toContain('- Item A');
    expect(output).toContain('- Item B');
  });
});
