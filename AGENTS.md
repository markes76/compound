# Compound Project Instructions

## Mission

Compound makes tomorrow easier because of what the user did today, without the user having to know how.

Build for non-developers first. The default user should never need to understand skills, hooks, MCP, SQLite, schemas, transcripts, or terminal commands.

## Product Rules

- Local-first only for v1.
- No cloud service, authentication, telemetry, payments, pricing tiers, or in-app assistant chat.
- Do not add features outside the MVP or roadmap without explicit user confirmation.
- Do not write to real agent directories during development, including `~/.codex`, `~/.claude`, `~/.agents`, Cursor config, or MCP config paths. Use a sandboxed test directory until the user explicitly approves a real-system write.
- Keep Obsidian optional. It is a sync target, not a dependency.
- The onboarding must reach the Today tab in under 90 seconds and must not show a terminal.

## Stack

- Electron, React, TypeScript, Tailwind, Radix primitives, and Bun.
- Use Bun scripts and Bun's test runner where practical.
- Do not add a new top-level dependency unless it is in the build prompt or the user explicitly confirms it.
- Prefer small, focused modules with typed boundaries between Electron main, preload, renderer, and shared code.

## Codex Notes

- `AGENTS.md` is the project-scoped instruction file for Codex.
- The build prompt names `~/.codex/skills/<name>/SKILL.md` as the Codex skill output path. Current Codex docs also document user skills under `$HOME/.agents/skills`. The Codex adapter must verify the active Codex version and supported skill paths at runtime before writing anything.
- Current Codex docs document hooks behind the `codex_hooks` feature flag and show `hooks.json` or inline `[hooks]` tables as hook sources.
- All adapter writes must default to a sandbox path in development.

## UI Voice

Use plain, short copy. Avoid jargon unless the current level reveals the advanced surface.

Do not use these words in product UI: leverage, synergy, ecosystem, ideate.

Prefer:

- "Want me to remember this and offer it as a one-click action next time?"
- "When this happens, do that."
- "Your brain"
- "What's new in your tools"
- "Hmm, two of your notes disagree. Which is right?"

## Verification

- Add tests before behavior code.
- Run `bun test` before claiming tests pass.
- Run `bun run typecheck` before claiming TypeScript is clean.
- Run `bun run build` before claiming the app builds.
- For UI work, verify the built renderer opens in Electron before claiming the shell is usable.
