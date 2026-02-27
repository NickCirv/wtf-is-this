import { readFileSync } from 'fs';
import { basename } from 'path';
import { detectLanguage } from './detector.js';
import { analyzeStructure } from './analyzer.js';
import { explain } from './explainer.js';
import { scanDirectory } from './scanner.js';

export { detectLanguage } from './detector.js';
export { analyzeStructure } from './analyzer.js';
export { explain } from './explainer.js';
export { scanDirectory } from './scanner.js';
export { formatExplanation, formatDirectory } from './formatter.js';

/**
 * Analyze a file on disk.
 * @param {string} filePath - Absolute path to file
 * @param {object} opts
 * @returns {object}
 */
export async function analyzeFile(filePath, opts = {}) {
  let content;
  try {
    content = readFileSync(filePath, 'utf8');
  } catch (err) {
    throw new Error(`Cannot read file: ${filePath} (${err.message})`);
  }

  const detected = detectLanguage(filePath, content);
  const structure = analyzeStructure(content, detected.language);
  const explanation = explain({ ...detected, ...structure });

  return {
    file: basename(filePath),
    filePath,
    ...detected,
    ...structure,
    ...explanation,
  };
}

/**
 * Analyze a raw code snippet (from stdin or string).
 * @param {string} content  - Code content
 * @param {string} langHint - Optional language override
 * @param {object} opts
 * @returns {object}
 */
export async function analyzeSnippet(content, langHint = null, opts = {}) {
  let detected;

  if (langHint) {
    // Map common shorthands to language names
    const hintMap = {
      js:   { language: 'JavaScript', variant: null, confidence: 1.0 },
      ts:   { language: 'TypeScript', variant: null, confidence: 1.0 },
      jsx:  { language: 'JavaScript', variant: 'JSX', confidence: 1.0 },
      tsx:  { language: 'TypeScript', variant: 'TSX', confidence: 1.0 },
      py:   { language: 'Python',     variant: null, confidence: 1.0 },
      go:   { language: 'Go',         variant: null, confidence: 1.0 },
      rs:   { language: 'Rust',       variant: null, confidence: 1.0 },
      rb:   { language: 'Ruby',       variant: null, confidence: 1.0 },
      php:  { language: 'PHP',        variant: null, confidence: 1.0 },
      java: { language: 'Java',       variant: null, confidence: 1.0 },
      sh:   { language: 'Shell',      variant: 'Bash', confidence: 1.0 },
      sql:  { language: 'SQL',        variant: null, confidence: 1.0 },
      css:  { language: 'CSS',        variant: null, confidence: 1.0 },
      scss: { language: 'CSS',        variant: 'SCSS', confidence: 1.0 },
    };
    detected = hintMap[langHint.toLowerCase()] || detectLanguage(`snippet.${langHint}`, content);
  } else {
    detected = detectLanguage('snippet', content);
  }

  const structure = analyzeStructure(content, detected.language);
  const explanation = explain({ ...detected, ...structure });

  return {
    file: 'stdin',
    filePath: null,
    ...detected,
    ...structure,
    ...explanation,
  };
}

/**
 * Analyze a directory.
 * @param {string} dirPath
 * @param {object} opts
 * @returns {object}
 */
export async function analyzeDir(dirPath, opts = {}) {
  return scanDirectory(dirPath);
}
