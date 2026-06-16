# Auto Complexity Router

一个 Claude Code 本地插件，用来在开始编码前快速判断任务复杂度，在开发完成后检查相关文档是否需要同步，并为 MemPalace 提供分阶段召回和本地开发记忆存储规范。

它的目标不是替代 `superpowers`、TDD、系统化调试或计划型 workflow，而是先做一次低成本路由：

- 小改动、小 bug、几行代码：走轻量路径，少读文件、窄范围修改、跑最小验证。
- 根因不明、跨模块、权限/安全/数据/并发/构建部署等高风险任务：升级到完整 workflow。
- 需求不清、架构/产品/UI 设计、多阶段任务：先做设计或计划。
- 代码通过验证后：按任务复杂度决定是否运行文档同步。
- 需要历史上下文、项目记忆、人物/项目/历史事件或旧决策时：先做 MemPalace 分阶段召回，再决定是否进入代码搜索。
- 需要沉淀项目记忆时：按 wing、room、drawer 类型和关键词规范存储，减少低质量重复记忆。

## 适用场景

适合这类请求：

```text
小bug，改几行代码
修一下 settings label 的错别字
判断这个问题需不需要用 superpowers
这个任务是简单修复还是需要先写计划？
开发完成后检查相关文档是否要同步
先从 MemPalace 查一下这个项目之前怎么处理的
不要一次搜不到记忆就直接全仓库扫代码
把这次讨论结论按 MemPalace 规范存起来
给这个迭代建立中文业务词到代码命名的映射卡
```

不建议用它绕过这些要求：

- 用户明确要求使用某个 skill 或 workflow。
- 任务涉及安全、权限、数据迁移、支付、隐私、公共 API、并发、缓存、构建部署。
- 已经出现多次失败、flaky 测试、根因不明。
- 需要最终声明“已修复/已完成/测试通过”时，仍然要做验证。

## 安装方式一：Marketplace 安装（推荐）

这是最接近常见 `install plugin` 的方式：先把 HTTP Git 仓库注册为 marketplace，再安装插件。

Windows PowerShell：

```powershell
claude plugin marketplace add http://git.hgj.net/larry.luo/auto-complexity-router.git --scope user
claude plugin install task-complexity-router@auto-complexity-router --scope user
```

如果你是在本机开发调试，也可以把本地目录注册为 marketplace：

```powershell
claude plugin marketplace add D:\projects\tools\task-complexity-router-claude-plugin --scope user
claude plugin install task-complexity-router@auto-complexity-router --scope user
```

Claude Code 内也可以执行：

```text
/plugin marketplace add http://git.hgj.net/larry.luo/auto-complexity-router.git
/plugin install task-complexity-router@auto-complexity-router
/reload-plugins
```

安装后检查：

```powershell
claude plugin list
```

如果已安装但未启用：

```powershell
claude plugin enable task-complexity-router
```

## 安装方式二：本地持久安装

如果你想先克隆到用户本地插件目录，再注册为 Claude Code marketplace：

```powershell
git clone http://git.hgj.net/larry.luo/auto-complexity-router.git `
  "$env:USERPROFILE\plugins\auto-complexity-router"

claude plugin marketplace add "$env:USERPROFILE\plugins\auto-complexity-router" --scope user
claude plugin install task-complexity-router@auto-complexity-router --scope user
```

然后重新打开 Claude Code，或执行：

```text
/reload-plugins
```

## 安装方式三：临时试用

如果只想在当前会话临时加载，不需要安装到用户目录：

```powershell
git clone http://git.hgj.net/larry.luo/auto-complexity-router.git `
  D:\projects\tools\auto-complexity-router

claude --plugin-dir D:\projects\tools\auto-complexity-router
```

这种方式只对当前 Claude Code 会话生效。

## 使用方式

### 1. 自动调用

插件安装并启用后，Claude Code 可以根据 skill 的 `description` 自动调用：

- `task-complexity-router`：在编码、调试、评审、重构、bug 修复、功能开发前判断轻量/重流程。
- `auto-doc-sync`：在代码变更通过验证后，检查 README、docs、API 文档、架构/配置文档和公共代码注释是否需要同步。
- `mempalace-recall-strategy`：在大范围代码探索前，对 MemPalace 记忆执行种子查询、扩展词、代码形态词、wing/room 过滤、噪声收窄等分阶段召回。
- `mempalace-storage-standard`：在存储、整理、维护 MemPalace 项目记忆时，规范 wing/room、术语卡、迭代映射卡、代码路径卡和 session 事实卡。

自动调用是模型根据 skill 描述进行的智能选择，不是硬性拦截器，也不保证每次都会触发。如果你希望某个项目稳定地先路由，再决定是否使用重 workflow，请把下方“项目指令”片段加入项目 `CLAUDE.md`。

### 2. 手动路由一个任务

在 Claude Code 中运行：

```text
/task-complexity-router:route 小bug，改几行代码
```

示例输出：

```text
Route: S1 lightweight fix.
Why: one isolated bug in one file, no contract/data/security risk, obvious focused verification.
Next: inspect narrowly, patch minimally, and run the smallest useful verification.
```

### 3. 调用 skill

如果你想让 Claude Code 读取完整规则：

```text
/task-complexity-router:task-complexity-router
```

然后描述你的任务，例如：

```text
判断这个 bug 应该走轻量修复还是 systematic-debugging。
```

### 4. 文档同步收尾

开发任务完成并通过验证后，可以运行：

```text
/task-complexity-router:doc-sync
```

也可以显式指定模式：

```text
/task-complexity-router:doc-sync 快速模式
/task-complexity-router:doc-sync 标准模式
/task-complexity-router:doc-sync 完整模式
```

默认联动规则：

| 任务路由 | 文档同步 |
| --- | --- |
| S1 | 快速模式：主要检查公共代码注释，发现明显文档漂移时提示 |
| S2 | 标准模式：检查注释、同模块 README、API 文档 |
| S3/S4 | 完整模式：检查模块文档、API 文档、架构/配置文档 |

文档同步只应在代码已经通过验证后执行。默认不创建新文档，只更新已有相关文档；除非用户明确要求，或项目规范明确要求新增模块/功能必须有对应文档。找不到相关文档时只报告结果。

### 5. 在项目指令中强制先路由

如果你希望某个项目总是先判断复杂度，再决定是否使用重 workflow，可以把下面规则加入项目的 `CLAUDE.md` 或类似指令文件：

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

### 6. MemPalace 召回增强

如果一个任务可能依赖历史记忆、项目上下文、旧决策、人物/项目/历史事件，先运行：

```text
/task-complexity-router:memory-recall D projects serp admin eyun-order 舱保
```

默认召回梯度：

| 阶段 | 动作 |
| --- | --- |
| Seed | 使用项目路径、模块名、业务词组合初始查询 |
| Broaden | 移除精确路径，保留业务词、中英文同义词 |
| Code-shape | 加入 `controller service mapper xml dto enum pageCode API composable` |
| Palace scope | 查看 wing/room 总览，再按项目、sessions、technical、architecture、planning 等过滤 |
| Narrow noisy recall | 结果太噪时加 endpoint、enum、table、文档路径、类名或方法名 |
| Repo search | 召回失败后再用 `rg`，从已知入口开始，不直接全量读代码 |

召回时先提取五类锚点：业务词、代码指纹、迭代标识、服务范围、上下文类型。中文业务词保留中文，类名/枚举/方法/接口等代码指纹保留英文。

对 `D:\projects\serp\admin`，默认关键词模板：

```text
D projects serp admin eyun-order smart-saas-client-web
业务词 中文词 英文词
pageCode controller service mapper xml dto enum api composable
AGENTS CLAUDE START requirements solution plan review
```

输出会标注命中数、置信度和 palace 覆盖度；当召回结果不足时，先扩展或收窄查询，最后才转入局部 `rg`。

### 7. MemPalace 存储规范

当你希望把任务结论、业务术语、中文到代码命名映射、关键代码路径、历史决策或 session 事实沉淀到 MemPalace 时，运行：

```text
/task-complexity-router:memory-store 迭代 12 订单状态自动流转，OrderStateMachineService.fireEvent 是状态流转入口
```

默认存储规则：

| 记忆类型 | 推荐位置 | 用途 |
| --- | --- | --- |
| 术语卡 | `project-{name}-glossary/glossary` 或 `shared-glossary/glossary` | 收敛中文术语、黑话、同义词和代码命名 |
| 迭代映射卡 | `project-{name}-iterations` | 记录中文任务、业务关键词、实际类名/方法/枚举/表名和历史决策 |
| 代码路径卡 | `project-{name}/code-path` | 记录核心入口、调用链、关联文件和注意事项 |
| session 事实卡 | `project-{name}-sessions/sessions` | 只存会话结论、风险、待确认问题和待办 |
| 决策/排障卡 | `project-{name}/decisions` 或 `project-{name}/troubleshooting` | 记录方案取舍、根因、修复路径和过时决策 |

关键约束：

- 写入前先搜索已有术语卡、映射卡、决策卡和代码路径卡，优先更新或链接，避免重复。
- 每个 drawer 只写一个主题，超过约 2000 中文字要拆分。
- 标题必须包含可搜索关键词，例如迭代号、业务词、代码名、日期或决策。
- 每个 drawer 底部加 `## 关键词`，包含 5-10 个中文业务词、英文代码名、项目名和任务/迭代号。
- session 只存结论，不存完整对话原文。

输出会给出目标 wing、room、drawer 类型、创建/更新/链接建议、拟写内容和质量检查。

## 路由等级

| 等级 | 适用情况 | 默认处理方式 |
| --- | --- | --- |
| S0 | 只回答问题，不改代码 | 直接回答 |
| S1 | 1-2 个文件内的小修复，风险低，验证明确 | 轻量修复 |
| S2 | 清楚的局部行为变更，通常 2-5 个文件 | 简短 checklist，加 focused tests |
| S3 | 根因不明、失败反复、flaky、跨模块或高风险 | 用 systematic-debugging / TDD / subagents |
| S4 | 需求、架构、产品、UI、多阶段任务 | 先做 brainstorming / shape / writing-plans |

判断原则：

```text
复杂度 = 不确定性 + 影响范围 + 风险 + 验证成本
```

代码行数只能作为次要参考。一个“一行改动”如果涉及权限、安全或数据，也应该升级到 S3。

## CLI 辅助分类器

插件内置一个可选 Node.js 脚本，适合在命令行里快速判断：

```powershell
node skills\task-complexity-router\scripts\classify-task.mjs `
  --text "小bug 改几行代码" `
  --files 1
```

示例输出：

```json
{
  "level": "S1",
  "route": "lightweight fix",
  "next": "Inspect narrowly, patch minimally, and run the smallest useful verification."
}
```

这个脚本只是辅助判断，最终仍以 skill 规则和实际代码上下文为准。

## 开发和验证

在插件根目录运行：

```powershell
claude plugin validate .
```

验证分类脚本：

```powershell
node skills\task-complexity-router\scripts\classify-task.mjs `
  --text "fix flaky auth timeout" `
  --files 2
```

预期应路由到 `S3 risky investigation`。

## 更新

如果你是按 Marketplace 方式安装：

```powershell
claude plugin marketplace update auto-complexity-router
claude plugin update task-complexity-router@auto-complexity-router
```

如果你是直接克隆到本地插件目录：

```powershell
git -C "$env:USERPROFILE\plugins\auto-complexity-router" pull
claude plugin marketplace update auto-complexity-router
claude plugin update task-complexity-router@auto-complexity-router
```

然后重新打开 Claude Code，或执行：

```text
/reload-plugins
```

## 目录结构

```text
.
├── .claude-plugin/
│   └── plugin.json
├── commands/
│   ├── doc-sync.md
│   ├── memory-store.md
│   ├── memory-recall.md
│   └── route.md
└── skills/
    ├── auto-doc-sync/
    │   └── SKILL.md
    ├── mempalace-recall-strategy/
    │   └── SKILL.md
    ├── mempalace-storage-standard/
    │   └── SKILL.md
    └── task-complexity-router/
        ├── SKILL.md
        ├── references/
        └── scripts/
```
