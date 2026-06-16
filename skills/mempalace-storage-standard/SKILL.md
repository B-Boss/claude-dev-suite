---
name: mempalace-storage-standard
description: Use when storing, mining, organizing, updating, or maintaining MemPalace memories for local development projects; especially for terminology cards, Chinese-to-code mappings, iteration cards, session fact extraction, project wings/rooms, drawer quality, cross-project glossary reuse, and avoiding noisy or duplicate memories.
---

# MemPalace Storage Standard

Use this skill when writing to MemPalace. The goal is high-signal local development memory: searchable business terms, explicit Chinese-to-code mappings, durable decisions, and small fact cards instead of noisy transcripts.

## Storage Principles

- Store conclusions, mappings, decisions, and code entrypoints; do not store full conversations.
- Keep one drawer focused on one topic. Split drawers that exceed about 2000 Chinese characters.
- Preserve both Chinese business language and actual English code names.
- Prefer project isolation by wing, with shared terms in `shared-glossary` and shared engineering patterns in `shared-patterns`.
- Before creating a drawer, search for an existing term, mapping, or decision so you update or link instead of duplicating.

## Wing Layout

Use one project wing by default:

| Wing | Use |
| --- | --- |
| `project-{name}` | Project code, architecture, code paths, decisions, troubleshooting |
| `project-{name}-iterations` | Requirement and iteration mapping cards |
| `project-{name}-sessions` | Session fact cards |
| `project-{name}-glossary` | Project-specific terms |
| `shared-glossary` | Cross-project business and technical terms |
| `shared-patterns` | Cross-project architecture, debugging, and design patterns |

If a project has fewer than about 200 drawers, keeping everything in `project-{name}` is acceptable. Once it grows past about 500 drawers, split out `iterations`, `sessions`, and `glossary`.

## Room Layout

Use these room names consistently:

| Room | Use |
| --- | --- |
| `glossary` | Business terms, jargon, synonyms, code naming mappings |
| `architecture` | Modules, dependencies, technical choices, layering |
| `code-path` | Core classes, methods, functions, APIs, typical entrypoints |
| `decisions` | Chosen solutions, tradeoffs, durable constraints |
| `troubleshooting` | Bug causes, incident clues, debugging paths, fixes |
| `sessions` | Extracted session conclusions |

For heavy business areas, add domain rooms such as `domain-order`, `domain-payment`, `domain-inventory`, or `domain-user`.

## Drawer Types

### Term Card

Use for one core concept, especially when Chinese terms, jargon, aliases, and code names differ.

```markdown
## 标准名
{standard business term}

## 别名 / 黑话 / 同义词
- {alias}
- {jargon}
- {English term}

## 代码命名
- 实体/模型：{ClassName}
- 枚举：{EnumName}
- 服务：{ServiceName}
- 数据库表：{table_name}

## 业务说明
{short explanation of the concept}

## 关键词
{Chinese term}, {alias}, {English code name}, {project}, {iteration if any}
```

### Iteration Mapping Card

Use for each requirement, iteration, or task that maps Chinese business language to actual implementation names.

```markdown
## 中文任务名
{iteration or task name}

## 业务关键词
{keyword A}, {keyword B}, {keyword C}

## 代码命名映射
| 中文概念 | 实际代码命名 | 说明 |
| --- | --- | --- |
| {concept} | {ClassName.methodName} | {meaning} |

## 关键路径
{EntryClass.methodName}
  -> {NextClass.methodName}
  -> {FinalClass.methodName}

## 历史决策
- {decision}
- {risk}

## 关键词
{Chinese term}, {code name}, {iteration id}, {project}, {entity}
```

### Code Path Card

Use when the useful memory is an entrypoint or call path.

```markdown
## 代码路径
{path/class/method/API}

## 适用场景
{when this entrypoint matters}

## 调用链 / 关联文件
- {caller}
- {callee}
- {mapper/xml/dto/page}

## 注意事项
- {constraint, permission, tenant, cache, transaction, or risk}

## 关键词
{business term}, {class}, {method}, {table}, {project}
```

### Session Fact Card

Use after conversations. Store 1-3 facts for simple sessions, 3-7 for complex discussions, and avoid more than 10 unless the discussion should be split.

```markdown
## Session 时间
{YYYY-MM-DD}

## 来源
{task, iteration, or discussion name}

## 事实类型
{已确认决策 / 待确认问题 / 关键发现 / 风险坑点 / 待办}

## 内容
{one concise conclusion}

## 关联
- [[{mapping card}]]
- [[{term card}]]
- [[{code path card}]]

## 关键词
{Chinese term}, {code name}, {iteration id}, {project}, {fact type}
```

## Quality Rules

| Drawer type | Target length |
| --- | --- |
| Term card | 300-800 Chinese characters |
| Iteration mapping card | 500-1500 Chinese characters |
| Code path card | 300-1000 Chinese characters |
| Session fact card | 100-300 Chinese characters |

- Titles must include searchable keywords, such as iteration id, business term, code name, date, or decision.
- Add a `## 关键词` section to every drawer with 5-10 terms.
- Include Chinese business terms, English code names, project names, and iteration/task ids when available.
- Link or tunnel related memory: term -> code path, mapping -> term, session fact -> mapping, shared term -> project-specific drawers.
- Mark outdated decisions with `[DEPRECATED]` instead of deleting useful historical context.

## Storage SOP

For a new task or iteration:

1. Identify business terms and search for existing term cards.
2. Create or update term cards for important missing terms.
3. Create an iteration mapping card with Chinese concepts, actual code names, key paths, and decisions.
4. Search MemPalace for related code paths and link them to the mapping card.
5. After the solution is confirmed, update historical decisions and known risks.
6. After discussion, extract only session fact cards.

For a new repository:

1. Create `project-{name}`.
2. Create the standard rooms.
3. Mine architecture and core code paths first.
4. Add term mappings for the business language that appears in tasks.
5. Avoid one-shot full mining unless the repository is small and stable.

For maintenance:

1. Run MemPalace sync/prune when files are deleted or moved.
2. Merge duplicate term cards.
3. Mark outdated decisions with `[DEPRECATED]`.
4. Sample search quality with several real task phrases.

## Forbidden Patterns

- One drawer containing multiple unrelated topics.
- Code snippets without business or architectural explanation.
- Mixed Chinese/English room names without a stable convention.
- Full session transcripts.
- Ignoring synonyms, jargon, or alternate Chinese names.
- Duplicating cross-project terms inside every project instead of using `shared-glossary`.
