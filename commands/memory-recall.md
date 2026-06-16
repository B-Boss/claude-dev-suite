---
description: Run staged MemPalace recall before broad repository exploration
---

Use the `mempalace-recall-strategy` skill to run staged memory recall for:

```text
$ARGUMENTS
```

If `$ARGUMENTS` is empty, use the current conversation's active task.

Do not jump directly to broad repository search. First try seed, broadened, code-shape, palace-scope, and noisy-result narrowing stages as appropriate.

Return:

```text
Memory recall:
- Tried: <stages attempted>.
- Found: <useful memory summary or none>.
- Next: <repo search entrypoint, follow-up memory query, or task step>.
```
