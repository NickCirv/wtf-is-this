import { readdirSync, statSync } from 'fs';
import { join, relative, extname } from 'path';

// Directories to skip
const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt',
  '.cache', 'coverage', '__pycache__', '.venv', 'venv',
  'vendor', 'target', '.cargo', 'out', '.output', '.svelte-kit',
]);

// Extensions to skip (binary, media, lock files)
const SKIP_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.svg', '.webp',
  '.mp4', '.mp3', '.wav', '.mov', '.avi',
  '.zip', '.tar', '.gz', '.rar', '.7z',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx',
  '.lock', '.map', '.min.js', '.min.css',
  '.woff', '.woff2', '.ttf', '.eot',
  '.DS_Store', '.env.local',
]);

/**
 * Recursively walk a directory, collecting file paths.
 * @param {string} dirPath
 * @param {string} root     - Used for relative path calculation
 * @returns {string[]}      - Absolute file paths
 */
function walkDir(dirPath, root) {
  const results = [];

  let entries;
  try {
    entries = readdirSync(dirPath, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;

    const fullPath = join(dirPath, entry.name);

    if (entry.isDirectory()) {
      results.push(...walkDir(fullPath, root));
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (SKIP_EXTS.has(ext)) continue;

      let size;
      try {
        size = statSync(fullPath).size;
      } catch {
        size = 0;
      }

      // Skip very large files (>1MB) for performance
      if (size < 1_000_000) {
        results.push(fullPath);
      }
    }
  }

  return results;
}

/**
 * Guess project type from language + framework combination
 */
function inferProjectType(languages, frameworks, filePaths) {
  const hasFile = (name) => filePaths.some(p => p.endsWith(`/${name}`) || p.endsWith(`\\${name}`));

  if (hasFile('package.json')) {
    if (frameworks.includes('Next.js'))    return 'Next.js Application';
    if (frameworks.includes('Nuxt'))       return 'Nuxt Application';
    if (frameworks.includes('Astro'))      return 'Astro Site';
    if (frameworks.includes('Electron'))   return 'Electron Desktop App';
    if (frameworks.includes('Express'))    return 'Express.js API Server';
    if (frameworks.includes('Fastify'))    return 'Fastify API Server';
    if (frameworks.includes('React'))      return 'React Application';
    if (frameworks.includes('Vue'))        return 'Vue Application';
    if (frameworks.includes('Commander'))  return 'Node.js CLI Tool';
    return 'Node.js Project';
  }

  if (hasFile('Cargo.toml'))         return 'Rust Project';
  if (hasFile('go.mod'))             return 'Go Module';
  if (hasFile('pyproject.toml') || hasFile('requirements.txt')) {
    if (frameworks.includes('Django'))   return 'Django Application';
    if (frameworks.includes('FastAPI'))  return 'FastAPI Application';
    if (frameworks.includes('Flask'))    return 'Flask Application';
    return 'Python Project';
  }
  if (hasFile('Gemfile'))            return 'Ruby / Rails Project';
  if (hasFile('composer.json'))      return 'PHP Project';
  if (hasFile('Dockerfile'))         return 'Dockerized Application';

  const topLang = Object.entries(languages).sort((a, b) => b[1] - a[1])[0];
  return topLang ? `${topLang[0]} Project` : 'Unknown Project';
}

/**
 * Scan a directory and return structured summary.
 * @param {string} dirPath
 * @returns {object} { path, files, summary }
 */
export async function scanDirectory(dirPath) {
  const { readFileSync } = await import('fs');
  const { detectLanguage } = await import('./detector.js');
  const { analyzeStructure } = await import('./analyzer.js');

  const allPaths = walkDir(dirPath, dirPath);
  const files = [];

  const languages = {};
  const allFrameworks = new Set();
  const allPatterns = new Set();

  for (const filePath of allPaths) {
    let content = '';
    try {
      content = readFileSync(filePath, 'utf8');
    } catch {
      continue;
    }

    const detected = detectLanguage(filePath, content);

    if (detected.language === 'Unknown') continue;

    const structure = analyzeStructure(content, detected.language);

    languages[detected.language] = (languages[detected.language] || 0) + 1;
    structure.frameworks.forEach(f => allFrameworks.add(f));
    structure.patterns.forEach(p => allPatterns.add(p));

    files.push({
      path: filePath,
      relativePath: relative(dirPath, filePath),
      language: detected.language,
      variant: detected.variant,
      lines: structure.lines,
      functions: structure.functions,
      frameworks: structure.frameworks,
      patterns: structure.patterns,
    });
  }

  const frameworks = [...allFrameworks];
  const patterns = [...allPatterns];
  const projectType = inferProjectType(languages, frameworks, allPaths);

  return {
    path: dirPath,
    files,
    summary: {
      projectType,
      totalFiles: files.length,
      languages,
      frameworks,
      patterns,
    },
  };
}
