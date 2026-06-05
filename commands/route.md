---
description: Classify a task and choose the lightest safe workflow
---

Use the `task-complexity-router` skill to classify this request:

```text
$ARGUMENTS
```

If `$ARGUMENTS` is empty, classify the current conversation's active user request.

Return only:

```text
Route: S0|S1|S2|S3|S4 <short label>.
Why: <one sentence>.
Next: <one sentence>.
Docs: <none for S0|quick for S1|standard for S2|full for S3/S4 after verification>.
```

Do not edit files from this command unless the user explicitly asks you to continue after the route decision.
