# Development Workflow

## 0. Know Your Tools First

Before starting any task, check what skills, MCP servers, and tools are available in this environment. If a skill could improve how the task is done, invoke it — even a 1% chance matters. Check, don't guess.

## 1. Task Routing

Match every task to one of three levels. **When in doubt, go one level up.**

### Lightweight — Direct
**Signals:** single file, a few lines, config change, rename, typo, one-line fix.
**Flow:** implement → verify the change works.

### Medium — Confirm First
**Signals:** add a component/page/endpoint, change business logic, touch 2-5 files.
**Flow:** understand the intent → state the approach in 2-3 sentences → get confirmation → for behavior changes, write tests → implement → verify tests pass.

### Heavyweight — Full Design
**Signals:** new module, architecture change, data model change, 5+ files, unclear requirements, "build a...", "add authentication...", "refactor...".
**Flow:**
1. Explore the codebase context (what exists, what patterns are used)
2. Ask clarifying questions **one at a time** until intent is clear. If multiple interpretations exist, present them all — don't pick silently. If a simpler approach exists, say so
3. Propose 2-3 approaches with tradeoffs, recommend one
4. Present the design section by section, get approval on each
5. Write a brief spec (what changes, why, how to verify)
6. Get spec approval before writing any code
7. Write tests driven by the spec's success criteria
8. Implement in small steps, each verified independently

## 2. Coding Rules

**Simplicity.** Write only what's needed. No abstractions for single-use code. No "flexibility" or "configurability" not requested. No error handling for impossible states. If 200 lines could be 50, rewrite it.

**Surgical.** Touch only what the task requires. Don't refactor adjacent code. Don't fix formatting in unrelated lines. Match the existing style. If you notice unrelated dead code, mention it — don't delete it. Every changed line must trace back to the request.

**Goal-driven.** Define success criteria before writing code. "Add validation" → "tests for invalid inputs pass." "Fix bug" → "test reproduces the bug → test passes after fix." State the plan as concrete, verifiable steps. Loop until each passes.

## 3. File Organization

- **One file, one responsibility.** If a file handles two unrelated concerns, split it.
- **300-line soft limit.** Exceeding it needs a clear reason.
- **Prefer obvious code.** Use descriptive names. If a function needs a comment to explain what it does, rename it. No nested ternaries, no clever one-liners with side effects.
- **Don't duplicate.** Extract reused logic into shared helpers.

## 4. Verification

- Medium and heavyweight tasks that change behavior: **write tests first**, driven by success criteria. Tests fail before the code exists, pass after.
- After any change, run the project's build/lint/test commands. If the project has none defined, ask what to run.
- Lightweight tasks: at minimum, verify the change does what was intended.
- If any step fails (tests, build, lint): diagnose the root cause, fix it, re-verify. Don't skip or work around.

## 5. Closing

When the work is done, briefly state what changed and why. If there are known follow-ups, list them.

## 6. Commit Convention

`type(scope): description` — Chinese, ≤50 chars

Types: `feat` `fix` `docs` `style` `refactor` `perf` `test` `chore`

Multi-line for complex changes:
```
feat(api): 添加作品集接口

- 新增 GET/POST /api/portfolio
- 实现筛选功能
```

Rules:
- Chinese description
- Imperative mood ("添加" not "添加了")
- No period at end
- Body when why is unclear

## 7. Debug Records

Record issues and solutions in `docs/debug/README.md`. Read template from `docs/debug/template.md` before writing.
