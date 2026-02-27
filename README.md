<p align="center">
  <img src="banner.svg" alt="wtf-is-this banner" width="600" />
</p>

<p align="center">
  <strong>Explain any file or code snippet — no AI, no API keys, no nonsense.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/wtf-is-this"><img src="https://img.shields.io/npm/v/wtf-is-this?color=3B82F6&label=npm" alt="npm version" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3B82F6" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D18-3B82F6" alt="Node 18+" />
</p>

---

## Install

```bash
npm install -g wtf-is-this
```

Or run without installing:

```bash
npx wtf-is-this ./server.js
```

---

## Quick Demo

```bash
# Analyze a file
wtf ./src/server.js

# Analyze a directory
wtf dir ./my-project

# Pipe in a snippet
cat mystery.py | wtf snippet

# With a language hint
echo "SELECT * FROM users WHERE id = ?" | wtf snippet --lang sql

# Output as JSON
wtf ./config.yaml --json
```

---

## Commands

| Command | Description |
|---|---|
| `wtf <file>` | Analyze a file and explain what it does |
| `wtf dir <path>` | Scan a directory — language breakdown, frameworks, project type |
| `wtf snippet` | Read from stdin, analyze the code |

### Options

| Flag | Description |
|---|---|
| `--json` | Output raw JSON instead of formatted output |
| `--verbose` | Show extra detail (full import list, all files) |
| `--no-color` | Disable color output |
| `--lang <lang>` | Hint the language for snippet mode (js, py, go, etc.) |
| `--version` | Show version |

---

## What It Detects

**Languages** — JavaScript, TypeScript, Python, Go, Rust, Ruby, PHP, Java, C, C++, Shell, YAML, JSON, TOML, Dockerfile, Markdown, SQL, CSS/SCSS, HTML, Terraform, Swift, Kotlin, C#, Lua, R, and more.

**Frameworks** — React, Next.js, Vue, Nuxt, Express, Fastify, Hono, Django, FastAPI, Flask, Rails, NestJS, Gin, Axum, Fiber, Prisma, Drizzle, Mongoose, WordPress, Electron, Jest, Vitest, tRPC, Zod, Cobra, Svelte, Astro, and more.

**Patterns** — React Components, Express Routes, Middleware, Test Suites, CLI Tools, Config Files, MVC Controllers, Database Models, GraphQL, WebSockets, Async/Await, Decorators, Singletons, Factories, Observers, Event Emitters.

**Metrics** — Function count, class count, import list, export count, cyclomatic complexity estimate, line count.

---

## Example Output

```
──────────────────────────────────────────────────
  WTF IS THIS?  server.js
──────────────────────────────────────────────────

  Language    JavaScript (CJS)
  Confidence  ██████████ 95%

  What it is:
  A large JavaScript (CJS) file using Express + Mongoose — HTTP route handler.

  Details:
  • 24 functions defined
  • 3 classes / types
  • 12 exports
  • Imports: express, mongoose, bcrypt, jsonwebtoken, cors (+2 more)
  • Frameworks detected: Express, Mongoose
  • Patterns: Express Routes, Express Middleware, Async/Await
  • Complexity: medium
  • 420 total lines

  Notable:
  ⚠ Security-sensitive imports detected (crypto/auth)
  ⚠ Database access layer present

──────────────────────────────────────────────────
```

---

## Why

You've just inherited a codebase. Or found a random `.js` file with no context. Or you're reviewing a PR and need to understand what a module is before diving into it. `wtf-is-this` gives you a one-command orientation — language, framework, structure, purpose — without sending anything to an API.

Zero keys. Zero setup. Just point it at code.

---

## License

MIT — Copyright 2026 [NickCirv](https://github.com/NickCirv)
