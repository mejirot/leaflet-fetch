#!/usr/bin/env node
import { Command } from 'commander';
import { fetchCommand } from './cli/commands/fetch.js';

const program = new Command();

program
  .name('leaflet-fetch')
  .description('CLI tool to fetch posts from leaflet.pub')
  .version('1.0.0');

program.addCommand(fetchCommand);

program.parse();
