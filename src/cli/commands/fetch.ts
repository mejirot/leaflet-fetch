import { Command } from 'commander';
import { writeFile } from 'fs/promises';
import chalk from 'chalk';
import { resolveHandle } from '../../utils/did-resolver.js';
import { fetchAllLeafletDocuments } from '../../api/atproto.js';
import { JsonFormatter, MarkdownFormatter } from '../../formatters/index.js';
import type { LeafletDocumentWithMeta } from '../../api/types.js';
import type { Formatter } from '../../formatters/types.js';

export const fetchCommand = new Command('fetch')
  .description('Fetch leaflet documents for a user')
  .argument('<handle>', 'User handle (e.g., user.bsky.social) or DID')
  .option('-f, --format <format>', 'Output format: json or markdown', 'json')
  .option('-o, --output <file>', 'Output to file instead of stdout')
  .action(async (handle: string, options: { format: string; output?: string }) => {
    try {
      // 1. Handle解決
      console.error(chalk.blue(`Resolving handle: ${handle}...`));
      const did = await resolveHandle(handle);
      console.error(chalk.green(`Resolved to DID: ${did}`));

      // 2. ドキュメント取得
      console.error(chalk.blue('Fetching documents...'));
      const records = await fetchAllLeafletDocuments(did);
      console.error(chalk.green(`Found ${records.length} document(s)`));

      if (records.length === 0) {
        console.error(chalk.yellow('No documents found for this user.'));
        return;
      }

      // 3. データ変換
      const documents: LeafletDocumentWithMeta[] = records.map((record) => ({
        uri: record.uri,
        cid: record.cid,
        document: record.value,
      }));

      // 4. フォーマット
      const formatter: Formatter =
        options.format === 'markdown' ? new MarkdownFormatter() : new JsonFormatter();

      const output = formatter.format(documents);

      // 5. 出力
      if (options.output) {
        await writeFile(options.output, output, 'utf-8');
        console.error(chalk.green(`Output written to: ${options.output}`));
      } else {
        console.log(output);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(chalk.red(`Error: ${message}`));
      process.exit(1);
    }
  });
