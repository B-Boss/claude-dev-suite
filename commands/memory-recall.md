---
description: Run staged MemPalace recall before broad repository exploration
---

Use the `mempalace-recall-strategy` skill to run staged memory recall for:

```text
$ARGUMENTS
```

If `$ARGUMENTS` is empty, use the current conversation's active task.

Do not jump directly to broad repository search. First extract business terms, code fingerprints, iteration identifiers, service scope, and context type; then run a bounded staged recall: seed query, broadened terms, code-shape terms, palace-scope filtering, and noisy-result narrowing as appropriate.

Use at most 3-5 targeted recall attempts before falling back to `rg`. Stop early when recall surfaces a concrete entrypoint, prior decision, iteration mapping, or known risk.

Return:

```text
## Recall Summary
- Hits: <N>
- Confidence: high|medium|low
- Coverage: sufficient|needs code search

## Relevant Context
- <memory/source> - <one-line summary>

## Key Code Paths
- <path/class/method/endpoint if known>

## Historical Decisions Or Risks
- <decision/risk or none found>

## Next Step
- <repo search entrypoint, follow-up memory query, or task step>
```
