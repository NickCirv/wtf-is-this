#!/usr/bin/env node

import { program } from 'commander';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { analyzeFile, analyzeSnippet, analyzeDir } from '../src/index.js';
import { formatExplanation, formatDirectory } from '../src/formatter.js';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

program
  .name('wtf')
  .description('Explain any file or code snippet — no AI, no API keys')
  .version(pkg.version);

// Default command: wtf <file>
program
  .argument('[file]', 'File to analyze')
  .option('--json', 'Output as JSON')
  .option('--verbose', 'Show extra detail')
  .option('--no-color', 'Disable color output')
  .action(async (file, opts) => {
    if (!file) {
      program.help();
      return;
    }

    try {
      const filePath = resolve(file);
      const result = await analyzeFile(filePath, opts);
      formatExplanation(result, opts);
    } catch (err) {
      if (opts.json) {
        process.stdout.write(JSON.stringify({ error: err.message }) + '\n');
      } else {
        process.stderr.write(`Error: ${err.message}\n`);
      }
      process.exit(1);
    }
  });

// wtf dir <path>
program
  .command('dir <path>')
  .description('Analyze a directory and summarize what it contains')
  .option('--json', 'Output as JSON')
  .option('--verbose', 'Show extra detail')
  .option('--no-color', 'Disable color output')
  .action(async (dirPath, opts) => {
    try {
      const absPath = resolve(dirPath);
      const result = await analyzeDir(absPath, opts);
      formatDirectory(result, opts);
    } catch (err) {
      if (opts.json) {
        process.stdout.write(JSON.stringify({ error: err.message }) + '\n');
      } else {
        process.stderr.write(`Error: ${err.message}\n`);
      }
      process.exit(1);
    }
  });

// wtf snippet — read from stdin
program
  .command('snippet')
  .description('Analyze code pasted via stdin')
  .option('--lang <language>', 'Hint the language (e.g. js, py, go)')
  .option('--json', 'Output as JSON')
  .option('--verbose', 'Show extra detail')
  .option('--no-color', 'Disable color output')
  .action(async (opts) => {
    try {
      const chunks = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      const content = Buffer.concat(chunks).toString('utf8');

      if (!content.trim()) {
        process.stderr.write('No input received on stdin.\n');
        process.exit(1);
      }

      const result = await analyzeSnippet(content, opts.lang, opts);
      formatExplanation(result, opts);
    } catch (err) {
      if (opts.json) {
        process.stdout.write(JSON.stringify({ error: err.message }) + '\n');
      } else {
        process.stderr.write(`Error: ${err.message}\n`);
      }
      process.exit(1);
    }
  });

program.parse();
