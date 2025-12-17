import type { Formatter } from './types.js';
import type {
  LeafletDocumentWithMeta,
  LeafletPage,
  LinearDocumentPage,
  BlockWrapper,
  InnerBlock,
  InnerTextBlock,
  InnerHeaderBlock,
  InnerImageBlock,
  InnerCodeBlock,
  InnerQuoteBlock,
  InnerUnorderedListBlock,
  InnerOrderedListBlock,
  ListItem,
  ListItemReal,
} from '../api/types.js';

/**
 * Markdownフォーマッター
 * Leafletドキュメントをmarkdown形式で出力する
 */
export class MarkdownFormatter implements Formatter {
  format(documents: LeafletDocumentWithMeta[]): string {
    return documents.map((doc) => this.formatDocument(doc)).join('\n\n---\n\n');
  }

  private formatDocument(docWithMeta: LeafletDocumentWithMeta): string {
    const doc = docWithMeta.document;
    const lines: string[] = [];

    // タイトル
    lines.push(`# ${doc.title}`);
    lines.push('');

    // メタデータ
    lines.push(`**Author**: ${doc.author}`);

    if (doc.publishedAt) {
      const date = new Date(doc.publishedAt);
      lines.push(`**Published**: ${date.toLocaleDateString('ja-JP')}`);
    }

    if (doc.tags && doc.tags.length > 0) {
      lines.push(`**Tags**: ${doc.tags.join(', ')}`);
    }

    if (doc.description) {
      lines.push('');
      lines.push(`> ${doc.description}`);
    }

    lines.push('');

    // ページコンテンツ
    const content = this.formatPages(doc.pages);
    if (content) {
      lines.push(content);
    }

    // URI（参照用）
    lines.push('');
    lines.push(`---`);
    lines.push(`*URI: ${docWithMeta.uri}*`);

    return lines.join('\n');
  }

  private formatPages(pages: LeafletPage[]): string {
    return pages.map((page) => this.formatPage(page)).join('\n\n');
  }

  private formatPage(page: LeafletPage): string {
    if (page.$type === 'pub.leaflet.pages.linearDocument') {
      const linearPage = page as LinearDocumentPage;
      if (!linearPage.blocks || linearPage.blocks.length === 0) {
        return '';
      }
      return this.formatBlockWrappers(linearPage.blocks);
    }

    // 未知のページタイプ
    return `<!-- Unknown page type: ${page.$type} -->`;
  }

  private formatBlockWrappers(blocks: BlockWrapper[]): string {
    return blocks.map((wrapper) => this.formatInnerBlock(wrapper.block)).join('\n\n');
  }

  private formatInnerBlock(block: InnerBlock): string {
    switch (block.$type) {
      case 'pub.leaflet.blocks.text':
        return this.formatTextBlock(block as InnerTextBlock);
      case 'pub.leaflet.blocks.header':
        return this.formatHeaderBlock(block as InnerHeaderBlock);
      case 'pub.leaflet.blocks.image':
        return this.formatImageBlock(block as InnerImageBlock);
      case 'pub.leaflet.blocks.code':
        return this.formatCodeBlock(block as InnerCodeBlock);
      case 'pub.leaflet.blocks.quote':
        return this.formatQuoteBlock(block as InnerQuoteBlock);
      case 'pub.leaflet.blocks.divider':
        return '---';
      case 'pub.leaflet.blocks.unorderedList':
        return this.formatUnorderedListBlock(block as InnerUnorderedListBlock);
      case 'pub.leaflet.blocks.orderedList':
        return this.formatOrderedListBlock(block as InnerOrderedListBlock);
      default:
        return `<!-- Unknown block type: ${block.$type} -->`;
    }
  }

  private formatTextBlock(block: InnerTextBlock): string {
    return block.plaintext;
  }

  private formatHeaderBlock(block: InnerHeaderBlock): string {
    const level = Math.min(Math.max(block.level || 1, 1), 6);
    const prefix = '#'.repeat(level + 1); // タイトルがh1なのでh2から
    return `${prefix} ${block.plaintext}`;
  }

  private formatImageBlock(block: InnerImageBlock): string {
    const alt = block.alt || 'image';
    // blobはCIDベースなので、実際のURLへの変換は複雑
    // ここではプレースホルダーを出力
    return `![${alt}](image)`;
  }

  private formatCodeBlock(block: InnerCodeBlock): string {
    const language = block.language || '';
    return `\`\`\`${language}\n${block.code}\n\`\`\``;
  }

  private formatQuoteBlock(block: InnerQuoteBlock): string {
    return block.plaintext
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
  }

  private formatUnorderedListBlock(block: InnerUnorderedListBlock): string {
    // 新形式（children）と旧形式（items）の両方に対応
    if (block.children && block.children.length > 0) {
      return this.formatRealListItems(block.children, '-');
    }
    if (block.items && block.items.length > 0) {
      return this.formatListItems(block.items, '-');
    }
    return '';
  }

  private formatOrderedListBlock(block: InnerOrderedListBlock): string {
    // 新形式（children）と旧形式（items）の両方に対応
    if (block.children && block.children.length > 0) {
      return block.children
        .map((item, index) => this.formatRealListItem(item, `${index + 1}.`, 0))
        .join('\n');
    }
    if (block.items && block.items.length > 0) {
      return block.items
        .map((item, index) => this.formatListItem(item, `${index + 1}.`, 0))
        .join('\n');
    }
    return '';
  }

  // 実際のAPI構造用
  private formatRealListItems(items: ListItemReal[], marker: string, depth: number = 0): string {
    return items.map((item) => this.formatRealListItem(item, marker, depth)).join('\n');
  }

  private formatRealListItem(item: ListItemReal, marker: string, depth: number): string {
    const indent = '  '.repeat(depth);
    const text = item.content?.plaintext || '';
    const line = `${indent}${marker} ${text}`;

    if (item.children && item.children.length > 0) {
      const childLines = this.formatRealListItems(item.children, '-', depth + 1);
      return `${line}\n${childLines}`;
    }

    return line;
  }

  // 旧形式（テスト用）
  private formatListItems(items: ListItem[], marker: string, depth: number = 0): string {
    return items.map((item) => this.formatListItem(item, marker, depth)).join('\n');
  }

  private formatListItem(item: ListItem, marker: string, depth: number): string {
    const indent = '  '.repeat(depth);
    const line = `${indent}${marker} ${item.text}`;

    if (item.children && item.children.length > 0) {
      const childLines = this.formatListItems(item.children, '-', depth + 1);
      return `${line}\n${childLines}`;
    }

    return line;
  }
}
