# Compound

Compound is a local-first desktop app that helps AI work build on itself.

It watches how someone uses tools like Codex CLI, notices repeated work, and turns useful patterns into one-click skills, hooks, and a maintained personal wiki. The goal is simple: tomorrow should be easier because of what the user did today.

Compound is built for people who use AI agents but do not want to learn terminal workflows, skill file formats, hook schemas, or config directories. The first screen is the actual workbench, not a tutorial.

## What Compound Does

- Notices repeated agent workflows and offers to remember them as skills.
- Keeps a local markdown wiki current as sources, files, transcripts, and notes arrive.
- Tracks what is new in connected AI tools and explains relevant changes in plain language.
- Lets users create automations with normal sentences like "When this happens, do that."
- Starts simple and reveals more control only when the user is ready.

## Principles

- Local-first. No cloud service in v1.
- File-based source of truth. SQLite is used only for local indexing.
- No authentication in v1.
- No telemetry in v1.
- No pricing, tiers, or paywalls in v1.
- MIT licensed from the first public release.

## Current Status

Compound is at `v0.0.1`: the public repository shell, project instructions, and first Electron workbench scaffold are being built.

## Development

Requirements:

- Bun
- Node.js
- macOS, Linux, or Windows with Electron support

Install dependencies:

```bash
bun install
```

Run tests:

```bash
bun test
```

Build the app:

```bash
bun run build
```

Launch the desktop app:

```bash
bun run dev
```

## License

MIT
