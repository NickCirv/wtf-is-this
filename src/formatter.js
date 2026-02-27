import chalk from 'chalk';

// Brand accent
const ACCENT = '#3B82F6';

const accent  = (s) => chalk.hex(ACCENT)(s);
const dim     = (s) => chalk.dim(s);
const bold    = (s) => chalk.bold(s);
const green   = (s) => chalk.green(s);
const yellow  = (s) => chalk.yellow(s);
const gray    = (s) => chalk.gray(s);

// Symbols
const SYM = {
  bullet:  '•',
  arrow:   '→',
  star:    '★',
  tick:    '✓',
  warn:    '⚠',
  file:    '📄',
  folder:  '📁',
  divider: '─',
};

function divider(width = 50) {
  return gray(SYM.divider.repeat(width));
}

function confidenceBar(confidence) {
  const filled = Math.round(confidence * 10);
  const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);
  const pct = Math.round(confidence * 100);
  return `${accent(bar)} ${pct}%`;
}

/**
 * Format a single file explanation.
 * @param {object} result - { file, language, variant, confidence, summary, purpose, details, notable }
 * @param {object} opts   - { json, verbose, color }
 */
export function formatExplanation(result, opts = {}) {
  if (opts.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    return;
  }

  const lines = [];

  lines.push('');
  lines.push(divider());
  lines.push(`  ${accent('WTF IS THIS?')}  ${dim(result.file || 'stdin')}`);
  lines.push(divider());
  lines.push('');

  // Language + confidence
  const langStr = result.variant
    ? `${bold(result.language)} ${gray(`(${result.variant})`)}`
    : bold(result.language);
  lines.push(`  ${accent('Language')}   ${langStr}`);
  lines.push(`  ${accent('Confidence')} ${confidenceBar(result.confidence)}`);
  lines.push('');

  // Summary
  lines.push(`  ${bold('What it is:')}`);
  lines.push(`  ${result.summary}`);
  lines.push('');

  // Details
  if (result.details && result.details.length > 0) {
    lines.push(`  ${bold('Details:')}`);
    for (const d of result.details) {
      lines.push(`  ${gray(SYM.bullet)} ${d}`);
    }
    lines.push('');
  }

  // Notable
  if (result.notable && result.notable.length > 0) {
    lines.push(`  ${bold('Notable:')}`);
    for (const n of result.notable) {
      lines.push(`  ${yellow(SYM.warn)} ${n}`);
    }
    lines.push('');
  }

  // Verbose: raw imports list
  if (opts.verbose && result.imports && result.imports.length > 0) {
    lines.push(`  ${bold('All Imports:')}`);
    for (const imp of result.imports) {
      lines.push(`  ${gray(SYM.arrow)} ${imp}`);
    }
    lines.push('');
  }

  lines.push(divider());
  lines.push('');

  process.stdout.write(lines.join('\n') + '\n');
}

/**
 * Format directory scan results.
 * @param {object} result - { path, files, summary }
 * @param {object} opts   - { json, verbose, color }
 */
export function formatDirectory(result, opts = {}) {
  if (opts.json) {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    return;
  }

  const { path: dirPath, files, summary } = result;
  const lines = [];

  lines.push('');
  lines.push(divider());
  lines.push(`  ${accent('WTF IS THIS DIRECTORY?')}  ${dim(dirPath)}`);
  lines.push(divider());
  lines.push('');

  // Project type
  lines.push(`  ${bold('Project Type:')} ${summary.projectType}`);
  lines.push(`  ${bold('Files Scanned:')} ${files.length}`);
  lines.push('');

  // Language breakdown
  if (Object.keys(summary.languages).length > 0) {
    lines.push(`  ${bold('Language Breakdown:')}`);
    const sorted = Object.entries(summary.languages).sort((a, b) => b[1] - a[1]);
    for (const [lang, count] of sorted) {
      const pct = Math.round((count / files.length) * 100);
      lines.push(`  ${gray(SYM.bullet)} ${lang.padEnd(18)} ${accent(count + ' files')}  ${gray(pct + '%')}`);
    }
    lines.push('');
  }

  // Frameworks found
  if (summary.frameworks.length > 0) {
    lines.push(`  ${bold('Frameworks Detected:')} ${summary.frameworks.join(', ')}`);
    lines.push('');
  }

  // Patterns found
  if (summary.patterns.length > 0) {
    lines.push(`  ${bold('Code Patterns:')}`);
    for (const p of summary.patterns.slice(0, 8)) {
      lines.push(`  ${green(SYM.tick)} ${p}`);
    }
    lines.push('');
  }

  // File list (verbose)
  if (opts.verbose && files.length > 0) {
    lines.push(`  ${bold('Files:')}`);
    for (const f of files.slice(0, 30)) {
      lines.push(`  ${gray(SYM.arrow)} ${f.relativePath}  ${dim(f.language)}`);
    }
    if (files.length > 30) {
      lines.push(`  ${gray(`... and ${files.length - 30} more`)}`);
    }
    lines.push('');
  }

  lines.push(divider());
  lines.push('');

  process.stdout.write(lines.join('\n') + '\n');
}
