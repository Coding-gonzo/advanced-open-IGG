# Agent Tasks

## Task Template

```md
# Task

## Goal

...

## Constraints

- Do not change unrelated systems.
- Keep existing behavior unless explicitly changed.
- Update `docs-ai/02_change_log.md`.
- Add comments where assumptions are made.
- Game must compile after the change.

## Files to inspect first

- ...

## Expected result

- ...

## Do not do

- ...
```

## Completed

### 2026-07-07 - Create AI Documentation Folder and Code Map

Goal:
- Prepare the source tree for incremental AI-assisted development.

Result:
- `docs-ai/` was created.
- Initial code map was written.
- No gameplay code was changed.

## Suggested Next Task

# Task: Verify Build Baseline

## Goal

Find and document a repeatable compile/run command for this source snapshot.

## Constraints

- Do not change gameplay code.
- Do not refactor.
- Only update documentation unless a minimal build metadata fix is explicitly approved.

## Files to inspect first

- `README.md`
- `.project`
- `.classpath`
- `open-ig.iml`
- `src/hu/openig/GameWindow.java`

## Expected result

- `docs-ai/01_code_map.md` or this file documents how to compile/run.
- If build cannot be verified from command line, document the blocker.

