---
description: Check and synchronize documentation after verified coding work
---

Use the `auto-doc-sync` skill.

Mode hint from the user:

```text
$ARGUMENTS
```

If `$ARGUMENTS` is empty, infer the mode from the most recent task route:

- S1 -> 快速模式
- S2 -> 标准模式
- S3 or S4 -> 完整模式

Only run this after the implementation has been freshly verified. If verification has not happened in the current conversation, ask for or run the relevant verification first instead of editing documentation.
