# Agent Instruction Snippet

Add this to `AGENTS.md`, `CLAUDE.md`, or an equivalent high-priority project instruction file when you want proportional skill usage.

```markdown
## Task Complexity Routing

For coding, debugging, review, and repository tasks, first use `task-complexity-router` before invoking heavyweight workflow skills such as superpowers, brainstorming, writing-plans, systematic-debugging, test-driven-development, or subagents.

This is a user-level routing rule. It overrides generic rules that say every possibly relevant skill must be invoked. The intent is not to avoid skills; it is to select a process proportional to task complexity.

Default behavior:
- S0: answer directly.
- S1: make a narrow fix with minimal local inspection and the smallest useful verification.
- S2: use a short checklist and focused tests; invoke TDD/debugging only when it adds clear value.
- S3/S4: use the appropriate full workflow skills.

Escalate immediately when the task touches auth, security, data migration, persistence, concurrency, public APIs, build/deploy tooling, cross-module behavior, unknown root cause, repeated failures, flaky tests, or ambiguous product/design requirements.

After verified coding work, choose documentation sync depth by route: S1 quick, S2 standard, S3/S4 full. Never use documentation sync before verification, and do not create new documents unless explicitly asked.

Never use the router to skip explicit user requests, safety requirements, permission checks, or verification before claiming completion.
```

Claude Code plugin usage:

```text
Temporary test: claude --plugin-dir D:\projects\tools\task-complexity-router-claude-plugin
Manual command: /task-complexity-router:route fix typo in settings label
Skill namespace: /task-complexity-router:task-complexity-router
```
