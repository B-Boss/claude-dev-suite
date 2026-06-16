---
name: mempalace-recall-strategy
description: Use before broad code exploration when MemPalace, memory palace, project memory, prior decisions, people, projects, historical events, or repo history may help; especially when an initial memory search is weak, noisy, or missing and the agent needs staged recall before using wide rg/code reading.
---

# MemPalace Recall Strategy

Use this skill as an agent execution layer on top of MemPalace search/KG tools. The goal is not to replace MemPalace retrieval; it is to prevent giving up after one weak query and immediately scanning the repository.

## Rule

Before broad code exploration, run staged memory recall. For questions about people, projects, historical events, prior decisions, or likely remembered repository context, search memory or query the knowledge graph first.

Weak recall means no useful hit, only unrelated hits, very broad/noisy hits, or results that cannot guide the next action.

## Staged Recall

1. Seed query
   - Combine workspace/project anchors with task anchors.
   - Example: `D projects serp admin eyun-order cabin guarantee 舱保`.

2. Broaden terms
   - Remove exact paths and keep business terms, English/Chinese synonyms, and domain words.
   - Example: `cabin guarantee booking guarantee 舱保 舱位保障`.

3. Switch to code-shape terms
   - Add architecture and artifact words that often appear in memories.
   - Use terms such as `controller service mapper xml dto enum pageCode API composable`.

4. Scope by palace structure
   - Inspect wing/room overview with `mempalace_status` or the equivalent available tool.
   - Retry with likely filters: project wings first, then sessions, technical, architecture, planning, or similarly named rooms.

5. Narrow noisy recall
   - Do not abandon memory because results are noisy.
   - Add one concrete artifact: endpoint, enum, table, document path, module name, pageCode, route name, class, or method.

6. Fall back to repo search
   - Only after staged recall fails, move to `rg`.
   - Start from known entrypoints or artifacts surfaced by recall, not full-code reading.

## Search Hints

Use short keyword queries for `mempalace_search`; put explanatory background in `context` if the tool supports it. Prefer multiple targeted attempts over one long paragraph.

When available:

- Use `mempalace_kg_query` for people, teams, projects, ownership, or temporal facts.
- Use `mempalace_search` for decisions, implementation history, code paths, bugs, requirements, and prior session details.
- Use `mempalace_status` before wing/room filtering.

## Default Template For `D:\projects\serp\admin`

Start with:

```text
D projects serp admin eyun-order smart-saas-client-web <business terms> <中文词> <English terms>
```

Then mix in code-shape terms as needed:

```text
pageCode controller service mapper xml dto enum api composable
```

Process-document terms:

```text
AGENTS CLAUDE START requirements solution plan review
```

## Output

Keep the user-facing summary short:

```text
Memory recall:
- Tried: seed -> broadened -> code-shape -> wing filter.
- Found: <useful memory or none>.
- Next: <repo search entrypoint or implementation step>.
```

If memory was useful, say which query stage found it. If all recall stages fail, state that repo search is now justified.
