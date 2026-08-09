# Planet Defense Simulation

Codex-compatible adaptation of the useful parts of Claude Code Game Studios.

## Session entry

Read `README.md`, `design/game-concept.md`, `docs/ARCHITECTURE.md`,
`docs/OPENIGG_REUSE.md`, and `production/vertical-slice.md` before changing code.

## Working agreement

- Keep simulation, rendering, input and data definitions separate.
- Use fixed-step, deterministic simulation rules; rendering may interpolate.
- Treat OpenIGG as a behavioral and visual reference, not an architecture to copy.
- Record every reused formula or asset with exact provenance.
- Add focused tests for simulation behavior and run `npm test` plus `npm run build`.
- Keep prototypes playable; document intentional shortcuts and balance constants.
- Do not start or stop long-running servers without the user's instruction.
- Do not commit or publish. Any future repository remains private by default.

## Lean studio workflow

For each vertical slice: concept -> system rules -> architecture -> implementation
-> deterministic tests -> playtest findings -> scope decision. The user owns product
decisions; implementation may proceed autonomously within an approved task.
