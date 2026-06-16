---
description: Store or maintain MemPalace memories using the local development storage standard
---

Use the `mempalace-storage-standard` skill to decide how to store or update MemPalace memory for:

```text
$ARGUMENTS
```

If `$ARGUMENTS` is empty, use the current conversation's active project, task, or session conclusion.

Before creating new drawers, search for existing related term cards, mapping cards, decisions, and code-path cards. Prefer updating or linking existing memory over duplicating it.

Return:

```text
## Storage Plan
- Wing: <target wing>
- Room: <target room>
- Drawer type: term|iteration-mapping|code-path|session-fact|decision|troubleshooting
- Action: create|update|link|deprecate|skip

## Proposed Content
<concise drawer content or update summary>

## Links
- <related drawer/card/wing if known>

## Quality Check
- Keywords: present|missing
- Scope: single-topic|needs split
- Duplication risk: low|medium|high
```

Do not store full session transcripts. Store only durable conclusions, mappings, decisions, risks, entrypoints, and follow-up facts.
