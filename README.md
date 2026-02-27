<p align="center">
  <img src="banner.svg" width="600" />
</p>

<h1 align="center">wtf-is-this</h1>
<p align="center"><strong>Point it at any file. It tells you WTF it is.</strong></p>

<p align="center">
  <a href="#install"><img src="https://img.shields.io/badge/npx-wtf--is--this-blue?style=flat-square" alt="npx" /></a>
  <img src="https://img.shields.io/badge/no%20AI-local%20only-green?style=flat-square" alt="no AI" />
  <img src="https://img.shields.io/badge/30%2B%20languages-%E2%9C%93-brightgreen?style=flat-square" alt="languages" />
  <a href="LICENSE"><img src="https://img.shields.io/github/license/NickCirv/wtf-is-this?style=flat-square" alt="license" /></a>
</p>

<p align="center">
  <em>Inherited a codebase? Reviewing a PR? Just confused? Let wtf explain it.</em>
</p>

---

## The Problem

You open a file. It's 400 lines of someone else's code. No comments. The function is called `handleStuff`. The import tree goes 6 levels deep. You just want to know: **what does this file DO?**

```bash
npx wtf server.js
```

Done. No AI. No API key. No internet. Just pattern matching that actually works — in ~50ms.

---

## Quick Start

```bash
npx wtf server.js           # what is this file?
npx wtf dir ./src           # what is this project?
echo "code" | npx wtf snippet  # what is this code?
```

Or install globally:

```bash
npm install -g wtf-is-this
wtf server.js
```

---

## Sample Output

```
──────────────────────────────────────────────────
  WTF IS THIS?  server.js
──────────────────────────────────────────────────

  Language   JavaScript (Node.js)
  Confidence █████████░ 90%

  What it is:
  An Express HTTP server with middleware, route handlers, and database connection.

  Details:
  • 12 functions, 2 classes, 8 imports
  • Frameworks: Express, Mongoose
  • Patterns: REST API, Middleware Chain, Error Handler
  • Complexity: medium
  • 247 total lines

  Notable:
  ⚠ Contains hardcoded port (3000) — consider env variable
──────────────────────────────────────────────────
```

---

## What It Detects

| Detection | Details |
|-----------|---------|
| **Languages** | 30+ via extension, shebang, and content analysis |
| **Frameworks** | React, Express, Django, FastAPI, Rails, Spring, and 50+ more |
| **Patterns** | MVC, hooks, middleware, CLI, tests, configs, migrations |
| **Purpose** | Server, library, config, test, script, component, entry point |
| **Complexity** | Function count, nesting depth, import tree size |

Full list: JavaScript, TypeScript, Python, Go, Rust, Ruby, PHP, Java, C, C++, Shell, YAML, JSON, TOML, Dockerfile, Markdown, SQL, CSS/SCSS, HTML, Terraform, Swift, Kotlin, C#, Lua, R, and more.

---

## How It Works

1. **Detect** — Extension + shebang + content heuristics identify the language
2. **Analyze** — Pattern matching finds frameworks, structures, and complexity
3. **Explain** — Human-readable summary of what the file IS and what it DOES

No model calls. No network requests. Pure static analysis.

---

## Zero AI. Zero Setup.

> No OpenAI key. No Claude API. No internet connection.
>
> `wtf-is-this` uses static analysis and pattern matching. It runs in ~50ms. It works offline. It works in CI. It works everywhere Node runs.

---

## Commands

| Command | Description |
|---------|-------------|
| `wtf <file>` | Analyze a file and explain what it does |
| `wtf dir <path>` | Scan a directory — language breakdown, frameworks, project type |
| `wtf snippet` | Read from stdin, analyze the code |

### Options

| Flag | Description |
|------|-------------|
| `--json` | Output raw JSON — pipe into CI pipelines, jq, anything |
| `--verbose` | Deep analysis — full import list, all detected files |
| `--no-color` | Disable color output |
| `--lang <lang>` | Hint the language for snippet mode (js, py, go, etc.) |
| `--version` | Show version |

---

## Use Cases

- **Onboarding** — Orient yourself in a new codebase before reading a single line
- **Code review** — Understand what a file does before reviewing the diff
- **Legacy code** — Decode files with no comments and cryptic names
- **CI pipelines** — `--json` output for automated code auditing
- **Teaching** — Show students what kind of file they're looking at

---

Built by [@NickCirv](https://github.com/NickCirv) · MIT License
