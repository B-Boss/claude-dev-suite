---
name: task-complexity-router
description: Use before coding, debugging, code review, refactoring, repository changes, bug fixes, feature work, or tool use when the agent needs to choose between a lightweight fix and heavyweight workflows such as superpowers, brainstorming, TDD, systematic-debugging, writing-plans, or subagents.
---

# Task Complexity Router

Use this skill as a cheap gate before loading heavier workflow skills. The goal is proportional process: small tasks get small handling; complex or risky tasks still get full discipline.

## Priority Rules

- User instructions and repo instructions are higher priority than any generic skill-loading rule.
- If the user explicitly asks for a named skill, tool, plan, review, TDD, or superpowers workflow, follow that request.
- Otherwise, classify the task here before invoking heavyweight process skills.
- Do not use this router to skip safety checks, permissions, tests, or verification.
- If classification is uncertain after cheap inspection, choose the higher level.

## Cheap Inspection Budget

Spend at most 1-3 minutes before classifying:

- Read the user request and any named files, symbols, errors, or commands.
- Check only immediate local context: matching files, nearest caller/callee, package/test scripts, or recent diff when relevant.
- Avoid broad repo exploration unless the request already looks cross-cutting.
- If the root cause is unknown after the budget, escalate at least one level.

## Levels

| Level | Use When | Default Route |
| --- | --- | --- |
| S0 answer-only | No code changes; explanation, command, translation, or quick lookup from local context. | Answer directly. No process skill. |
| S1 pinpoint change | One known issue, usually 1-2 files, small patch, no public contract/data/security risk, verification command is obvious. | Lightweight fix. No heavyweight skill by default. |
| S2 contained implementation | Clear behavior change, 2-5 files, local tests available, limited blast radius, requirements mostly known. | Short checklist, focused tests, optional TDD/debugging skill only if useful. |
| S3 risky investigation | Unknown root cause, repeated failure, flaky/timing issue, auth/security/data migration, concurrency, performance, public API, cross-module behavior, or 5+ files. | Use systematic debugging, TDD, planning, or subagents as appropriate. |
| S4 product/architecture | Ambiguous requirements, new feature area, UX/product design, architecture, multi-phase work, major refactor, or user asks for a plan/spec. | Use brainstorming/shape/writing-plans or equivalent full workflow. |

## S1 Lightweight Fix Protocol

Use this for tiny bugs and few-line changes.

1. State the route in one short sentence if helpful: `Route: S1 lightweight fix; I will inspect the target, patch narrowly, and run the smallest verification.`
2. Inspect only the target file and immediate related code.
3. Make the smallest coherent edit.
4. Run the narrowest relevant verification: one focused test, typecheck/lint for the touched area, or a direct reproduction command.
5. If no automated check exists, perform the best cheap manual/static check and report the limitation.

Do not invoke brainstorming, full planning, subagents, or broad superpowers workflows for S1 unless an escalation trigger appears.

## Escalation Triggers

Move up at least one level when any trigger appears:

- The change touches authentication, authorization, payments, privacy, security, migrations, persistence, concurrency, caching, or public API contracts.
- The bug cannot be reproduced or root cause is still unknown after cheap inspection.
- A "simple" edit spreads beyond 2 files or exposes unclear ownership.
- Verification fails twice for different reasons.
- Tests are flaky, timing-dependent, or require environment diagnosis.
- The user asks for design, architecture, refactor, performance work, or a durable plan.
- You need to modify generated files, shared frameworks, build tooling, or deployment behavior.

## Skill Selection Matrix

| Situation | Skill To Use |
| --- | --- |
| Unknown bug, failing tests, inconsistent behavior, environment confusion | systematic-debugging |
| Clear new behavior or regression with a practical test harness | test-driven-development, scoped to the behavior |
| Ambiguous product, UX, architecture, or feature shape | brainstorming or shape |
| Multi-step implementation with dependencies | writing-plans |
| Independent subtasks that can proceed without shared state | subagent-driven-development or dispatching-parallel-agents |
| Final claim of fixed/complete/passing | verification-before-completion |
| Documentation may lag after verified coding work | auto-doc-sync |

## Completion Routing

After implementation is freshly verified, choose the documentation sync depth from the route:

| Task Route | Documentation Follow-up |
| --- | --- |
| S0 | No documentation sync unless the answer changed docs or user requested it. |
| S1 | Use auto-doc-sync quick mode: check public comments only; mention obvious doc drift. |
| S2 | Use auto-doc-sync standard mode: comments, same-module README, API docs if affected. |
| S3 | Use auto-doc-sync full mode when behavior, API, architecture, config, or docs changed. |
| S4 | Use auto-doc-sync full mode after implementation phases that change durable behavior. |

Do not perform documentation sync before verification. Do not create new docs unless the user explicitly asks; update existing docs only.

## Decision Output

Keep the routing output small:

```text
Route: S1 lightweight fix.
Why: one isolated bug in one file, no contract/data/security risk, obvious focused verification.
```

For S2-S4, add the next process step:

```text
Route: S3 risky investigation.
Why: root cause is unknown and failures are timing-dependent.
Next: use systematic-debugging before editing.
```

## Common Mistakes

| Mistake | Correction |
| --- | --- |
| Treating every possible skill match as mandatory | Route first unless the user explicitly requested the skill. |
| Calling a task small because the requested output is small | Classify by risk and uncertainty, not line count alone. |
| Skipping verification for S1 | Lightweight still requires evidence. |
| Staying in S1 after two failed attempts | Escalate to debugging or planning. |
| Using this router to bypass explicit user instructions | User instructions win. |

## Optional CLI Helper

For repeatable classification inside this Claude Code plugin, run:

```bash
node "${CLAUDE_PLUGIN_ROOT}/skills/task-complexity-router/scripts/classify-task.mjs" --text "fix small bug in order drawer" --files 1
```

When using this skill outside the plugin directory, run:

```bash
node scripts/classify-task.mjs --text "fix small bug in order drawer" --files 1
```

Use the result as a hint, not as a substitute for judgment.
