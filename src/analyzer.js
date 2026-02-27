// Framework detection patterns keyed by language
const FRAMEWORK_PATTERNS = {
  JavaScript: [
    { name: 'React',      pattern: /from ['"]react['"]|require\(['"]react['"]\)/ },
    { name: 'Next.js',    pattern: /from ['"]next\/|next\/app|next\/router/ },
    { name: 'Vue',        pattern: /from ['"]vue['"]|createApp\(/ },
    { name: 'Nuxt',       pattern: /from ['"]nuxt['"]|defineNuxtConfig/ },
    { name: 'Express',    pattern: /require\(['"]express['"]\)|from ['"]express['"]/ },
    { name: 'Fastify',    pattern: /require\(['"]fastify['"]\)|from ['"]fastify['"]/ },
    { name: 'Hono',       pattern: /from ['"]hono['"]/ },
    { name: 'Koa',        pattern: /require\(['"]koa['"]\)|from ['"]koa['"]/ },
    { name: 'Svelte',     pattern: /from ['"]svelte['"]|\$:\s|on:click/ },
    { name: 'Astro',      pattern: /from ['"]astro['"]|Astro\.props/ },
    { name: 'Electron',   pattern: /require\(['"]electron['"]\)|from ['"]electron['"]/ },
    { name: 'Jest',       pattern: /from ['"]jest['"]|describe\(|it\(|test\(|expect\(/ },
    { name: 'Vitest',     pattern: /from ['"]vitest['"]/ },
    { name: 'Prisma',     pattern: /from ['"]@prisma\/client['"]/ },
    { name: 'Drizzle',    pattern: /from ['"]drizzle-orm['"]/ },
    { name: 'Mongoose',   pattern: /require\(['"]mongoose['"]\)|from ['"]mongoose['"]/ },
    { name: 'Commander',  pattern: /from ['"]commander['"]|require\(['"]commander['"]\)/ },
    { name: 'Zod',        pattern: /from ['"]zod['"]/ },
  ],
  TypeScript: [
    { name: 'React',      pattern: /from ['"]react['"]/ },
    { name: 'Next.js',    pattern: /from ['"]next\/|next\/app/ },
    { name: 'NestJS',     pattern: /@Controller|@Injectable|@Module\(/ },
    { name: 'tRPC',       pattern: /from ['"]@trpc\// },
    { name: 'Express',    pattern: /from ['"]express['"]/ },
    { name: 'Prisma',     pattern: /from ['"]@prisma\/client['"]/ },
    { name: 'Zod',        pattern: /from ['"]zod['"]/ },
    { name: 'Vitest',     pattern: /from ['"]vitest['"]/ },
    { name: 'Jest',       pattern: /describe\(|it\(|test\(|expect\(/ },
  ],
  Python: [
    { name: 'Django',     pattern: /from django\.|import django/ },
    { name: 'FastAPI',    pattern: /from fastapi\.|import fastapi/ },
    { name: 'Flask',      pattern: /from flask\.|import flask/ },
    { name: 'SQLAlchemy', pattern: /from sqlalchemy\.|import sqlalchemy/ },
    { name: 'Pydantic',   pattern: /from pydantic\.|import pydantic|BaseModel/ },
    { name: 'Pytest',     pattern: /import pytest|@pytest\./ },
    { name: 'NumPy',      pattern: /import numpy|from numpy/ },
    { name: 'Pandas',     pattern: /import pandas|from pandas/ },
    { name: 'Celery',     pattern: /from celery\.|import celery/ },
    { name: 'LangChain',  pattern: /from langchain\.|import langchain/ },
  ],
  Go: [
    { name: 'Gin',        pattern: /["']github\.com\/gin-gonic\/gin["']/ },
    { name: 'Echo',       pattern: /["']github\.com\/labstack\/echo/ },
    { name: 'Fiber',      pattern: /["']github\.com\/gofiber\/fiber/ },
    { name: 'GORM',       pattern: /["']gorm\.io\/gorm["']/ },
    { name: 'Cobra',      pattern: /["']github\.com\/spf13\/cobra["']/ },
  ],
  Ruby: [
    { name: 'Rails',      pattern: /require ['"]rails['"]|Rails\.application|ActiveRecord/ },
    { name: 'Sinatra',    pattern: /require ['"]sinatra['"]/ },
    { name: 'RSpec',      pattern: /describe\s+\w+|it\s+['"]/ },
  ],
  PHP: [
    { name: 'Laravel',    pattern: /use Illuminate\\|Artisan::/ },
    { name: 'Symfony',    pattern: /use Symfony\\/ },
    { name: 'WordPress',  pattern: /add_action|add_filter|wp_enqueue/ },
    { name: 'Composer',   pattern: /namespace\s+\w+;/ },
  ],
  Rust: [
    { name: 'Tokio',      pattern: /#\[tokio::main\]|use tokio::/ },
    { name: 'Axum',       pattern: /use axum::/ },
    { name: 'Serde',      pattern: /#\[derive.*Serialize|use serde::/ },
    { name: 'Clap',       pattern: /use clap::/ },
  ],
};

// Code pattern detectors
const CODE_PATTERNS = [
  { name: 'React Component',  pattern: /\breturn\s+\(<|React\.createElement|JSX\.Element/ },
  { name: 'React Hooks',      pattern: /\buse[A-Z]\w+\(/ },
  { name: 'Express Middleware', pattern: /\(req,\s*res,\s*next\)/ },
  { name: 'Express Routes',   pattern: /\.(get|post|put|delete|patch)\(['"]\/\w*['"]/ },
  { name: 'Async/Await',      pattern: /\basync\s+function|\bawait\s+/ },
  { name: 'Test Suite',       pattern: /\b(describe|it|test)\s*\(|assert\.|expect\(/ },
  { name: 'CLI Tool',         pattern: /process\.argv|argparse|click\.|commander/ },
  { name: 'Config File',      pattern: /^(module\.exports\s*=|export default\s*{)/m },
  { name: 'MVC Controller',   pattern: /\b(Controller|Handler)\b.*class|\bcontroller\b/ },
  { name: 'Database Model',   pattern: /\b(Schema|Model|Entity|Table)\b.*class|@Entity|@Table/ },
  { name: 'Middleware',       pattern: /\bnext\(\)|app\.use\(/ },
  { name: 'WebSocket',        pattern: /WebSocket|socket\.on\(|io\.on\(/ },
  { name: 'GraphQL',          pattern: /gql`|buildSchema\(|@Resolver|typeDefs/ },
  { name: 'Event Emitter',    pattern: /\.on\(['"]|\.emit\(['"]|EventEmitter/ },
  { name: 'Singleton',        pattern: /getInstance\(\)|private static instance/ },
  { name: 'Factory Pattern',  pattern: /\bcreate\w+\(|factory\(|Factory\b/ },
  { name: 'Observer Pattern', pattern: /subscribe\(|unsubscribe\(|notify\(/ },
  { name: 'Decorator',        pattern: /@\w+\(|@\w+\b(?!\s*=)/ },
];

/**
 * Count functions based on language patterns
 */
function countFunctions(content, language) {
  const patterns = {
    JavaScript: /\bfunction\s+\w+|\b\w+\s*=\s*(async\s+)?\(.*\)\s*=>|\b\w+\s*\(.*\)\s*\{/gm,
    TypeScript: /\bfunction\s+\w+|\b\w+\s*=\s*(async\s+)?\(.*\)\s*=>|\bpublic\s+\w+\(|\bprivate\s+\w+\(/gm,
    Python:     /^def\s+\w+/gm,
    Go:         /^func\s+\w+/gm,
    Rust:       /^(pub\s+)?fn\s+\w+/gm,
    Ruby:       /^def\s+\w+/gm,
    PHP:        /function\s+\w+\s*\(/gm,
    Java:       /\b(public|private|protected)\s+\w[\w<>\[\]]*\s+\w+\s*\(/gm,
  };

  const re = patterns[language] || patterns.JavaScript;
  return (content.match(re) || []).length;
}

/**
 * Count classes based on language
 */
function countClasses(content, language) {
  const patterns = {
    JavaScript: /\bclass\s+\w+/gm,
    TypeScript: /\bclass\s+\w+|interface\s+\w+|type\s+\w+\s*=/gm,
    Python:     /^class\s+\w+/gm,
    Go:         /^type\s+\w+\s+struct/gm,
    Rust:       /^(pub\s+)?struct\s+\w+|^(pub\s+)?enum\s+\w+/gm,
    Ruby:       /^class\s+\w+/gm,
    PHP:        /\bclass\s+\w+/gm,
    Java:       /\bclass\s+\w+|\binterface\s+\w+/gm,
  };

  const re = patterns[language] || patterns.JavaScript;
  return (content.match(re) || []).length;
}

/**
 * Extract import/require statements
 */
function extractImports(content, language) {
  const results = new Set();

  if (['JavaScript', 'TypeScript'].includes(language)) {
    const esm = content.matchAll(/from\s+['"]([^'"]+)['"]/g);
    const cjs = content.matchAll(/require\(['"]([^'"]+)['"]\)/g);
    for (const m of esm) results.add(m[1]);
    for (const m of cjs) results.add(m[1]);
  } else if (language === 'Python') {
    const imp = content.matchAll(/^(?:from\s+(\S+)|import\s+(\S+))/gm);
    for (const m of imp) results.add(m[1] || m[2]);
  } else if (language === 'Go') {
    const imp = content.matchAll(/"([^"]+)"/g);
    for (const m of imp) {
      if (m[1].includes('/') || m[1].includes('.')) results.add(m[1]);
    }
  } else if (language === 'Rust') {
    const imp = content.matchAll(/^use\s+([\w:]+)/gm);
    for (const m of imp) results.add(m[1]);
  } else if (language === 'PHP') {
    const imp = content.matchAll(/^use\s+([\w\\]+)/gm);
    for (const m of imp) results.add(m[1]);
  } else if (language === 'Ruby') {
    const imp = content.matchAll(/^require\s+['"]([^'"]+)['"]/gm);
    for (const m of imp) results.add(m[1]);
  }

  return [...results].filter(s => s && !s.startsWith('.'));
}

/**
 * Count exports
 */
function countExports(content, language) {
  if (['JavaScript', 'TypeScript'].includes(language)) {
    const named = (content.match(/\bexport\s+(const|let|function|class|default)/g) || []).length;
    return named;
  }
  if (language === 'Go') {
    return (content.match(/^func\s+[A-Z]\w*/gm) || []).length;
  }
  if (language === 'Rust') {
    return (content.match(/^pub\s+(fn|struct|enum|mod)\s+\w+/gm) || []).length;
  }
  return 0;
}

/**
 * Simple cyclomatic complexity estimate (decision points)
 */
function estimateComplexity(content) {
  const decisions = [
    /\bif\s*\(/g,
    /\belse\s+if\s*\(/g,
    /\bwhile\s*\(/g,
    /\bfor\s*\(/g,
    /\bcase\s+\w+:/g,
    /\bcatch\s*\(/g,
    /\?\s*\w/g,  // ternary
    /&&|\|\|/g,
  ];

  let count = 1;
  for (const re of decisions) {
    count += (content.match(re) || []).length;
  }

  if (count <= 5)  return 'low';
  if (count <= 15) return 'medium';
  if (count <= 30) return 'high';
  return 'very high';
}

/**
 * Detect code patterns and frameworks
 */
function detectPatterns(content) {
  return CODE_PATTERNS
    .filter(({ pattern }) => pattern.test(content))
    .map(({ name }) => name);
}

function detectFrameworks(content, language) {
  const candidates = FRAMEWORK_PATTERNS[language] || [];
  return candidates
    .filter(({ pattern }) => pattern.test(content))
    .map(({ name }) => name);
}

/**
 * Analyze code structure.
 * @param {string} content  - File contents
 * @param {string} language - Detected language name
 * @returns {object}
 */
export function analyzeStructure(content, language) {
  const lines = content.split('\n');
  const nonEmpty = lines.filter(l => l.trim().length > 0).length;

  return {
    lines:      lines.length,
    nonEmpty,
    functions:  countFunctions(content, language),
    classes:    countClasses(content, language),
    imports:    extractImports(content, language),
    exports:    countExports(content, language),
    patterns:   detectPatterns(content),
    frameworks: detectFrameworks(content, language),
    complexity: estimateComplexity(content),
  };
}
