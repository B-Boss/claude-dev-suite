---
name: mempalace-recall-strategy
description: Use at task start, before analysis/planning/implementation/review, or before broad code exploration when MemPalace, memory palace, project memory, prior decisions, iteration history, people, projects, historical events, or repo history may help; especially when an initial memory search is weak, noisy, or missing.
---

# MemPalace Recall Strategy

Use this skill as an agent execution layer on top of MemPalace search/KG tools. The goal is to make memory recall proactive at task start, not a passive one-off search after code exploration has already begun.

## Rule

Before broad code exploration, run staged memory recall. For questions about people, projects, historical events, prior decisions, iteration requirements, business flows, troubleshooting history, or likely remembered repository context, search memory or query the knowledge graph first.

Weak recall means no useful hit, only unrelated hits, very broad/noisy hits, or results that cannot guide the next action.

Trigger this before `writing-plans`, `brainstorming`, `executing-plans`, implementation, or code review when the task likely depends on prior project context.

## Inputs To Extract

Extract these anchors from the user request before searching:

| Anchor | Examples |
| --- | --- |
| Business terms | 订单状态, 自动触发, 费用核销, 舱保 |
| Code fingerprints | class, enum, annotation, method, endpoint, table, pageCode |
| Iteration identifiers | `iter-94`, `iter-97`, `97期`, TAPD links |
| Service scope | `saas-service`, `saas-tenant`, `saas-portal`, `saas-support`, module path |
| Context type | business, code, iteration, troubleshooting |

Keep Chinese business terms in Chinese. Preserve English code fingerprints exactly.

## Staged Recall

1. Seed query
   - Combine workspace/project anchors with task anchors.
   - Prefer `business terms + code fingerprints + iteration identifiers` when available.
   - Example: `D projects serp admin eyun-order cabin guarantee 舱保`.

2. Broaden terms
   - Remove exact paths and keep business terms, English/Chinese synonyms, and domain words.
   - Example: `cabin guarantee booking guarantee 舱保 舱位保障`.

3. Switch to code-shape terms
   - Add architecture and artifact words that often appear in memories.
   - Use terms such as `controller service mapper xml dto enum pageCode API composable`.

4. Scope by palace structure
   - Inspect wing/room overview with `mempalace_status` or the equivalent available tool.
   - Retry with likely filters: project wings first, then iterations, sessions, technical, architecture, planning, or similarly named rooms.
   - If context type is known, bias filters: iteration -> iteration rooms; business -> business/domain rooms; code -> code/technical rooms; troubleshooting -> sessions/debug rooms.

5. Narrow noisy recall
   - Do not abandon memory because results are noisy.
   - Add one concrete artifact: endpoint, enum, table, document path, module name, pageCode, route name, class, or method.

6. Fall back to repo search
   - Only after staged recall fails, move to `rg`.
   - Start from known entrypoints or artifacts surfaced by recall, not full-code reading.
   - If palace is unavailable, say so and use local `rg`/file search as a fallback.

## Rank And Trust Results

Prefer results that match multiple anchors. Treat confidence as:

| Confidence | Signals |
| --- | --- |
| High | Business terms and code fingerprints both match; or iteration id matches directly. |
| Medium | Relevant wing/room plus one strong business/code anchor. |
| Low | Only generic semantic similarity, no concrete artifact, or noisy cross-project hit. |

When recall is weak, say coverage is low instead of treating memory as fact. Preserve drawer IDs, file paths, or source names when the tool returns them.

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

Use this structure when recall materially affects the task:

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
- <follow-up memory query, local rg entrypoint, plan step, or implementation step>
```

For small tasks, compress the same information into three bullets. If all recall stages fail, state that repo search is now justified.

## Degrade Safely

- Palace unavailable: switch to local `rg`/file search and say memory recall was unavailable.
- Too few results: broaden terms and remove filters before giving up.
- Too many results: sort by iteration id and code fingerprints, then keep top results.
- User query too vague: ask for business domain, service/module, iteration id, or one code artifact.
- Noisy results: narrow with one artifact instead of abandoning memory.
