# Project Rules

- Do not rewrite large systems without prior analysis.
- Preserve original gameplay unless a task explicitly changes it.
- Prefer additive changes over destructive changes.
- Every changed system must be documented in `docs-ai/02_change_log.md`.
- Keep commits small when this folder is used inside a Git checkout.
- Do not mix UI, simulation, savegame and balancing changes in one task.
- When unsure, add comments and document assumptions instead of guessing.
- Game must compile after every task.
- Current local source folder has no `.git` directory, so branch and commit steps require a real Git checkout first.

