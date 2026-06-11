# Auto Complexity Router

一个同时支持 **Claude Code** 和 **OpenAI Codex CLI** 的 Agent Skills 插件，用来在开始编码前快速判断任务复杂度，并在开发完成后检查相关文档是否需要同步。

> SKILL.md 格式遵循 [Agent Skills 开放标准](https://agentskills.io)，同一份 skill 文件无需修改即可在 Claude Code、Codex CLI、Gemini CLI、Cursor 等主流 AI 编程工具中通用。

它的目标不是替代 `superpowers`、TDD、系统化调试或计划型 workflow，而是先做一次低成本路由：

- 小改动、小 bug、几行代码：走轻量路径，少读文件、窄范围修改、跑最小验证。
- 根因不明、跨模块、权限/安全/数据/并发/构建部署等高风险任务：升级到完整 workflow。
- 需求不清、架构/产品/UI 设计、多阶段任务：先做设计或计划。
- 代码通过验证后：按任务复杂度决定是否运行文档同步。

## 适用场景

适合这类请求：

```text
小bug，改几行代码
修一下 settings label 的错别字
判断这个问题需不需要用 superpowers
这个任务是简单修复还是需要先写计划？
开发完成后检查相关文档是否要同步
```

不建议用它绕过这些要求：

- 用户明确要求使用某个 skill 或 workflow。
- 任务涉及安全、权限、数据迁移、支付、隐私、公共 API、并发、缓存、构建部署。
- 已经出现多次失败、flaky 测试、根因不明。
- 需要最终声明“已修复/已完成/测试通过”时，仍然要做验证。

## 安装方式一：Marketplace 安装（推荐）

这是最接近常见 `install plugin` 的方式：先把 GitHub 仓库注册为 marketplace，再安装插件。

Windows PowerShell：

```powershell
claude plugin marketplace add B-Boss/claude-dev-suite --scope user
claude plugin install task-complexity-router@claude-dev-suite --scope user
```

如果你的环境没有配置 GitHub SSH key，可以使用 HTTPS marketplace：

```powershell
claude plugin marketplace add https://github.com/B-Boss/claude-dev-suite --scope user
```

Claude Code 内也可以执行：

```text
/plugin marketplace add B-Boss/claude-dev-suite
/plugin install task-complexity-router@claude-dev-suite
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

如果你想直接克隆到用户本地 skills 目录：

```powershell
git clone git@github.com:B-Boss/claude-dev-suite.git `
  "$env:USERPROFILE\.claude\skills\task-complexity-router"

claude plugin validate "$env:USERPROFILE\.claude\skills\task-complexity-router"
```

然后重新打开 Claude Code，或执行：

```text
/reload-plugins
```

## 安装方式三：临时试用

如果只想在当前会话临时加载，不需要安装到用户目录：

```powershell
git clone git@github.com:B-Boss/claude-dev-suite.git `
  D:\projects\tools\auto-complexity-router

claude --plugin-dir D:\projects\tools\auto-complexity-router
```

这种方式只对当前 Claude Code 会话生效。

---

## Codex CLI 安装

SKILL.md 是开放标准，Codex 可以直接加载同一个 skill 目录。

### 方式一：克隆到项目 Skills 目录（推荐）

```bash
git clone git@github.com:B-Boss/claude-dev-suite.git /tmp/claude-dev-suite

# 复制 skills 到项目 .agents/skills/
mkdir -p .agents/skills
cp -r /tmp/claude-dev-suite/skills/task-complexity-router .agents/skills/
cp -r /tmp/claude-dev-suite/skills/auto-doc-sync .agents/skills/
```

### 方式二：安装到用户全局 Skills 目录

```bash
git clone git@github.com:B-Boss/claude-dev-suite.git /tmp/claude-dev-suite

mkdir -p ~/.agents/skills
cp -r /tmp/claude-dev-suite/skills/task-complexity-router ~/.agents/skills/
cp -r /tmp/claude-dev-suite/skills/auto-doc-sync ~/.agents/skills/
```

安装后重启 Codex，或执行 `$skills` 查看已安装的 skill 列表。

### 方式三：在项目 AGENTS.md 中强制启用路由

将 `templates/AGENTS.task-routing.md` 的内容复制到项目根目录的 `AGENTS.md` 中，Codex 会在每次任务启动时自动加载路由规则。

---

## 使用方式

### Claude Code

### 1. 自动调用

插件安装并启用后，Claude Code 可以根据两个 skill 的 `description` 自动调用：

- `task-complexity-router`：在编码、调试、评审、重构、bug 修复、功能开发前判断轻量/重流程。
- `auto-doc-sync`：在代码变更通过验证后，检查 README、docs、API 文档、架构/配置文档和公共代码注释是否需要同步。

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

如果你希望某个项目总是先判断复杂度，再决定是否使用重 workflow：

- **Claude Code**：把下面规则加入项目的 `CLAUDE.md`
- **Codex CLI**：把 `templates/AGENTS.task-routing.md` 的内容加入项目的 `AGENTS.md`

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

### Codex CLI

Codex 中 skill 通过 `$skill-name` 显式调用，也可以根据任务描述自动匹配。

**显式调用：**

```text
$task-complexity-router
$auto-doc-sync
```

**自动匹配：**

直接描述你的任务，Codex 会根据 skill 的 `description` 自动判断是否加载：

```text
Fix a small bug in the settings label
Should I use superpowers for this task?
Check if documentation needs updating after the API change
```

**查看已安装的 skills：**

```text
$skills
```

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
claude plugin marketplace update claude-dev-suite
claude plugin update task-complexity-router
```

如果你是直接克隆到本地 skills 目录：

```powershell
git -C "$env:USERPROFILE\.claude\skills\task-complexity-router" pull
```

然后重新打开 Claude Code，或执行：

```text
/reload-plugins
```

## 目录结构

```text
.
├── .claude-plugin/          # Claude Code 插件清单
│   ├── plugin.json
│   └── marketplace.json
├── commands/                # Claude Code 斜杠命令
│   ├── doc-sync.md
│   └── route.md
├── skills/
│   ├── auto-doc-sync/
│   │   ├── SKILL.md         # 通用 skill 定义（Claude Code + Codex 共用）
│   │   └── agents/
│   │       └── openai.yaml  # Codex 专属元数据
│   └── task-complexity-router/
│       ├── SKILL.md         # 通用 skill 定义（Claude Code + Codex 共用）
│       ├── agents/
│       │   └── openai.yaml  # Codex 专属元数据
│       ├── references/
│       │   ├── agent-instruction-snippet.md
│       │   └── routing-examples.md
│       └── scripts/
│           └── classify-task.mjs
└── templates/
    └── AGENTS.task-routing.md  # Codex AGENTS.md 指令模板
```
