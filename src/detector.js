import { extname, basename } from 'path';

// Extension → language map
const EXT_MAP = {
  '.js':    { language: 'JavaScript', variant: 'ESM/CJS' },
  '.mjs':   { language: 'JavaScript', variant: 'ESM' },
  '.cjs':   { language: 'JavaScript', variant: 'CJS' },
  '.jsx':   { language: 'JavaScript', variant: 'JSX' },
  '.ts':    { language: 'TypeScript', variant: 'TS' },
  '.tsx':   { language: 'TypeScript', variant: 'TSX' },
  '.py':    { language: 'Python',     variant: null },
  '.go':    { language: 'Go',         variant: null },
  '.rs':    { language: 'Rust',       variant: null },
  '.rb':    { language: 'Ruby',       variant: null },
  '.php':   { language: 'PHP',        variant: null },
  '.java':  { language: 'Java',       variant: null },
  '.c':     { language: 'C',          variant: null },
  '.cpp':   { language: 'C++',        variant: null },
  '.cc':    { language: 'C++',        variant: null },
  '.cxx':   { language: 'C++',        variant: null },
  '.h':     { language: 'C/C++ Header', variant: null },
  '.sh':    { language: 'Shell',      variant: 'Bash' },
  '.bash':  { language: 'Shell',      variant: 'Bash' },
  '.zsh':   { language: 'Shell',      variant: 'Zsh' },
  '.yaml':  { language: 'YAML',       variant: null },
  '.yml':   { language: 'YAML',       variant: null },
  '.json':  { language: 'JSON',       variant: null },
  '.toml':  { language: 'TOML',       variant: null },
  '.md':    { language: 'Markdown',   variant: null },
  '.mdx':   { language: 'Markdown',   variant: 'MDX' },
  '.sql':   { language: 'SQL',        variant: null },
  '.css':   { language: 'CSS',        variant: null },
  '.scss':  { language: 'CSS',        variant: 'SCSS' },
  '.sass':  { language: 'CSS',        variant: 'SASS' },
  '.less':  { language: 'CSS',        variant: 'LESS' },
  '.html':  { language: 'HTML',       variant: null },
  '.htm':   { language: 'HTML',       variant: null },
  '.xml':   { language: 'XML',        variant: null },
  '.svg':   { language: 'SVG',        variant: null },
  '.tf':    { language: 'Terraform',  variant: null },
  '.lua':   { language: 'Lua',        variant: null },
  '.swift': { language: 'Swift',      variant: null },
  '.kt':    { language: 'Kotlin',     variant: null },
  '.cs':    { language: 'C#',         variant: null },
  '.r':     { language: 'R',          variant: null },
};

// Filename-exact matches (no extension)
const FILENAME_MAP = {
  'Dockerfile':         { language: 'Dockerfile',  variant: null },
  'dockerfile':         { language: 'Dockerfile',  variant: null },
  'Makefile':           { language: 'Makefile',    variant: null },
  'makefile':           { language: 'Makefile',    variant: null },
  '.env':               { language: 'Env Config',  variant: null },
  '.gitignore':         { language: 'Gitignore',   variant: null },
  '.eslintrc':          { language: 'ESLint Config', variant: 'JSON' },
  'tsconfig.json':      { language: 'TypeScript',  variant: 'Config' },
  'package.json':       { language: 'JSON',        variant: 'NPM Package' },
  'composer.json':      { language: 'JSON',        variant: 'PHP Composer' },
  'Cargo.toml':         { language: 'TOML',        variant: 'Rust Cargo' },
  'pyproject.toml':     { language: 'TOML',        variant: 'Python Project' },
  'requirements.txt':   { language: 'Text',        variant: 'Python Requirements' },
  'go.mod':             { language: 'Go Module',   variant: null },
  'go.sum':             { language: 'Go Checksum', variant: null },
};

// Shebang → language
const SHEBANG_MAP = [
  { pattern: /node/,       language: 'JavaScript', variant: 'Node.js Script' },
  { pattern: /python3?/,   language: 'Python',     variant: 'Script' },
  { pattern: /ruby/,       language: 'Ruby',       variant: 'Script' },
  { pattern: /php/,        language: 'PHP',        variant: 'Script' },
  { pattern: /perl/,       language: 'Perl',       variant: 'Script' },
  { pattern: /bash/,       language: 'Shell',      variant: 'Bash Script' },
  { pattern: /zsh/,        language: 'Shell',      variant: 'Zsh Script' },
  { pattern: /sh/,         language: 'Shell',      variant: 'Shell Script' },
];

// Content heuristics for ambiguous cases
const CONTENT_PATTERNS = [
  { pattern: /^package\s+main/m,                  language: 'Go',         confidence: 0.9 },
  { pattern: /^fn\s+main\(\)/m,                   language: 'Rust',       confidence: 0.9 },
  { pattern: /^(use strict|use warnings)/m,       language: 'Perl',       confidence: 0.8 },
  { pattern: /^<\?php/m,                          language: 'PHP',        confidence: 0.95 },
  { pattern: /^(import|from)\s+\w+/m,            language: 'Python',     confidence: 0.6 },
  { pattern: /^(const|let|var)\s+\w+\s*=/m,      language: 'JavaScript', confidence: 0.6 },
  { pattern: /^(interface|type)\s+\w+\s*[={]/m,  language: 'TypeScript', confidence: 0.7 },
  { pattern: /SELECT\s+.+FROM\s+/i,              language: 'SQL',        confidence: 0.85 },
  { pattern: /^---\n/,                            language: 'YAML',       confidence: 0.8 },
  { pattern: /^\{[\s\S]*\}$/,                     language: 'JSON',       confidence: 0.7 },
];

/**
 * Detect language from file path + content.
 * @param {string} filePath - Absolute or relative file path
 * @param {string} content  - File contents
 * @returns {{ language: string, confidence: number, variant: string|null }}
 */
export function detectLanguage(filePath, content) {
  const name = basename(filePath);
  const ext = extname(name).toLowerCase();

  // 1. Exact filename match (highest priority)
  if (FILENAME_MAP[name]) {
    return { ...FILENAME_MAP[name], confidence: 1.0 };
  }

  // 2. Extension match
  if (EXT_MAP[ext]) {
    let result = { ...EXT_MAP[ext], confidence: 0.95 };

    // Refine JS vs TS by content
    if (result.language === 'JavaScript' && content) {
      if (/:\s*(string|number|boolean|any|void|Record|Array)\b/.test(content) ||
          /\binterface\s+\w+/.test(content)) {
        result = { language: 'TypeScript', variant: ext === '.tsx' ? 'TSX' : 'TS', confidence: 0.9 };
      }
    }

    return result;
  }

  // 3. Shebang detection
  if (content) {
    const firstLine = content.split('\n')[0] || '';
    if (firstLine.startsWith('#!')) {
      for (const { pattern, language, variant } of SHEBANG_MAP) {
        if (pattern.test(firstLine)) {
          return { language, variant, confidence: 0.92 };
        }
      }
    }

    // 4. Content heuristics
    let best = { language: 'Unknown', variant: null, confidence: 0 };
    for (const { pattern, language, confidence } of CONTENT_PATTERNS) {
      if (pattern.test(content) && confidence > best.confidence) {
        best = { language, variant: null, confidence };
      }
    }
    if (best.confidence > 0) return best;
  }

  return { language: 'Unknown', variant: null, confidence: 0 };
}
