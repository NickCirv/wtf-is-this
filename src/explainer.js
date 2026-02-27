// Purpose inference rules: pattern/language → readable purpose label
const PURPOSE_RULES = [
  { match: p => p.patterns.includes('Test Suite'),           label: 'Test Suite' },
  { match: p => p.patterns.includes('React Component'),      label: 'React Component' },
  { match: p => p.patterns.includes('Express Routes'),       label: 'HTTP Route Handler' },
  { match: p => p.patterns.includes('Express Middleware'),   label: 'Express Middleware' },
  { match: p => p.patterns.includes('CLI Tool'),             label: 'CLI Tool' },
  { match: p => p.patterns.includes('Config File'),          label: 'Configuration File' },
  { match: p => p.patterns.includes('Database Model'),       label: 'Database Model / Schema' },
  { match: p => p.patterns.includes('MVC Controller'),       label: 'MVC Controller' },
  { match: p => p.patterns.includes('GraphQL'),              label: 'GraphQL API' },
  { match: p => p.patterns.includes('WebSocket'),            label: 'WebSocket Handler' },
  { match: p => p.frameworks.includes('WordPress'),          label: 'WordPress Plugin / Theme Code' },
  { match: p => p.language === 'Dockerfile',                 label: 'Docker Container Definition' },
  { match: p => p.language === 'YAML' && p.patterns.length === 0, label: 'Configuration / Manifest' },
  { match: p => p.language === 'JSON' && p.variant === 'NPM Package', label: 'NPM Package Manifest' },
  { match: p => p.language === 'Markdown',                   label: 'Documentation' },
  { match: p => p.language === 'SQL',                        label: 'SQL Query / Migration' },
  { match: p => p.language === 'CSS' || p.language === 'SCSS', label: 'Stylesheet' },
  { match: p => p.language === 'Shell',                      label: 'Shell Script' },
  { match: p => p.language === 'Makefile',                   label: 'Build Script (Make)' },
  { match: p => p.language === 'Terraform',                  label: 'Infrastructure as Code (Terraform)' },
  { match: p => p.classes > 0 && p.functions > 3,            label: 'Class-Based Module' },
  { match: p => p.functions > 5 && p.classes === 0,          label: 'Utility / Helper Module' },
  { match: p => p.exports > 0 && p.functions <= 2,           label: 'Simple Module / Export' },
];

/**
 * Build the WTF summary sentence
 */
function buildSummary(analysis) {
  const { language, variant, frameworks, patterns, purpose, functions, classes, lines } = analysis;

  const langStr = variant ? `${language} (${variant})` : language;
  const frameworkStr = frameworks.length ? ` using ${frameworks.slice(0, 2).join(' + ')}` : '';
  const sizeStr = lines < 50 ? 'small' : lines < 200 ? 'mid-sized' : lines < 500 ? 'large' : 'very large';

  return `A ${sizeStr} ${langStr} file${frameworkStr} — ${purpose.toLowerCase()}.`;
}

/**
 * Generate detail bullets
 */
function buildDetails(analysis) {
  const details = [];
  const { functions, classes, imports, exports, patterns, frameworks, complexity, lines, language } = analysis;

  if (functions > 0) {
    details.push(`${functions} function${functions !== 1 ? 's' : ''} defined`);
  }
  if (classes > 0) {
    details.push(`${classes} class${classes !== 1 ? 'es' : ''} / type${classes !== 1 ? 's' : ''}`);
  }
  if (exports > 0) {
    details.push(`${exports} export${exports !== 1 ? 's' : ''}`);
  }
  if (imports.length > 0) {
    const external = imports.filter(i => !i.startsWith('.'));
    if (external.length > 0) {
      details.push(`Imports: ${external.slice(0, 5).join(', ')}${external.length > 5 ? ` (+${external.length - 5} more)` : ''}`);
    }
  }
  if (frameworks.length > 0) {
    details.push(`Frameworks detected: ${frameworks.join(', ')}`);
  }
  if (patterns.length > 0 && patterns[0] !== 'Config File') {
    details.push(`Patterns: ${patterns.slice(0, 3).join(', ')}`);
  }
  details.push(`Complexity: ${complexity}`);
  details.push(`${lines} total lines`);

  return details;
}

/**
 * Generate notable observations
 */
function buildNotable(analysis) {
  const notable = [];
  const { functions, classes, lines, complexity, patterns, frameworks, imports, language } = analysis;

  if (complexity === 'very high') {
    notable.push('High cyclomatic complexity — may be hard to maintain');
  }
  if (lines > 500) {
    notable.push('Large file — consider splitting into smaller modules');
  }
  if (functions === 0 && classes === 0 && !['YAML','JSON','Markdown','CSS','SQL','Dockerfile','Env Config','Gitignore','Text','Makefile'].includes(language)) {
    notable.push('No functions or classes detected — possibly declarative or config-only');
  }
  if (patterns.includes('Async/Await')) {
    notable.push('Uses async/await — asynchronous execution');
  }
  if (patterns.includes('Test Suite')) {
    notable.push('This is test code — not production runtime code');
  }
  if (patterns.includes('React Hooks') && !frameworks.includes('React')) {
    notable.push('React hook patterns detected — likely a React project');
  }
  if (imports.some(i => i.includes('crypto') || i.includes('bcrypt') || i.includes('jwt'))) {
    notable.push('Security-sensitive imports detected (crypto/auth)');
  }
  if (imports.some(i => i.includes('database') || i.includes('pg') || i.includes('mysql') || i.includes('sqlite'))) {
    notable.push('Database access layer present');
  }
  if (patterns.includes('WebSocket')) {
    notable.push('Real-time / bidirectional communication (WebSocket)');
  }
  if (frameworks.length > 3) {
    notable.push(`Many frameworks in one file (${frameworks.length}) — possibly an entry point or aggregator`);
  }

  return notable;
}

/**
 * Infer the file's primary purpose
 */
function inferPurpose(analysis) {
  for (const rule of PURPOSE_RULES) {
    if (rule.match(analysis)) return rule.label;
  }
  return 'General Purpose Module';
}

/**
 * Generate human-readable explanation.
 * @param {object} analysis - Combined detector + analyzer result
 * @returns {{ summary: string, details: string[], purpose: string, notable: string[] }}
 */
export function explain(analysis) {
  const purpose = inferPurpose(analysis);
  const enriched = { ...analysis, purpose };

  return {
    summary: buildSummary(enriched),
    purpose,
    details: buildDetails(enriched),
    notable: buildNotable(enriched),
  };
}
