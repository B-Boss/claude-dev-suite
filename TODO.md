# TODO 待实现清单

本文档记录 `task-complexity-router` 插件后续可迭代事项。优先级按实际收益和实现风险排序，后续开发时可以逐项拆分为 issue 或提交。

## P0：安装和分发稳定性

### 1. 验证 Claude Code 插件安装命令兼容性

- 目标：确认不同 Claude Code 版本下 HTTP Git marketplace 安装、本地目录安装的命令是否一致。
- 做法：
  - 在干净环境中测试 `claude plugin marketplace add http://git.hgj.net/larry.luo/auto-complexity-router.git --scope user`。
  - 测试本地目录安装：`claude plugin marketplace add D:\projects\tools\task-complexity-router-claude-plugin --scope user`。
  - 记录 `/plugin marketplace add` 和 `/plugin install` 在 Claude Code 交互模式中的表现。
- 验收：
  - README 中只保留确认可用的推荐路径。
  - 对 HTTP Git 不可用、网络不可达、本地目录 fallback 写出明确处理方式。

### 2. 提供一键安装脚本

- 目标：降低用户手动输入多条命令的成本。
- 做法：
  - 新增 `scripts/install.ps1`，自动检测 `claude` 命令、注册 marketplace、安装插件、提示 reload。
  - 支持 `-UseHttps` 参数，避免 SSH key 问题。
  - 支持 `-Scope user|project` 参数。
- 验收：
  - Windows PowerShell 下可以一条命令完成安装。
  - 脚本失败时输出可读错误，不吞掉 Claude CLI 原始报错。

## P1：自动调用稳定性

### 3. 优化 skill description 触发词

- 目标：提高 Claude Code 自动触发 `task-complexity-router` 和 `auto-doc-sync` 的概率。
- 做法：
  - 收集实际未触发的用户请求样例。
  - 调整两个 `SKILL.md` 的 `description`，覆盖“简单 bug”“几行代码”“是否需要 superpowers”“验证后同步文档”等常见表达。
  - 避免 description 过长或包含过多流程细节。
- 验收：
  - 至少覆盖 10 条真实或模拟请求。
  - 不导致明显误触发，例如纯聊天、纯解释问题、无需仓库上下文的问题。

### 4. 增加项目级指令模板

- 目标：让用户更容易在项目 `CLAUDE.md` 中强制启用路由策略。
- 做法：
  - 新增 `templates/CLAUDE.task-routing.md`。
  - 内容基于 `skills/task-complexity-router/references/agent-instruction-snippet.md`，但更适合直接复制到项目根目录。
  - README 增加引用，而不是重复大段模板。
- 验收：
  - 模板能直接复制使用。
  - README 和 reference snippet 不互相漂移。

## P1：路由能力增强

### 5. 扩展 CLI 分类器输出

- 目标：让命令行分类器更适合自动化和调试。
- 做法：
  - 为 `scripts/classify-task.mjs` 增加 `--format text|json`。
  - 增加 `--reason` 输出关键命中规则。
  - 增加 `--docs` 输出文档同步建议：none、quick、standard、full。
- 验收：
  - 默认输出保持兼容。
  - JSON 输出可被脚本稳定解析。
  - S0-S4 每个等级都有测试样例。

### 6. 增加分类器测试

- 目标：避免后续修改规则时破坏已有判断。
- 做法：
  - 新增轻量测试脚本，例如 `npm test` 或 `node scripts/test-classifier.mjs`。
  - 覆盖简单修复、高风险一行改动、跨模块改动、根因不明、多阶段需求、文档同步场景。
- 验收：
  - 本地能一条命令跑完。
  - README 的开发验证章节引用该测试命令。

## P2：文档同步能力增强

### 7. 增加 doc-sync 命令参数

- 目标：让 `/task-complexity-router:doc-sync` 更可控。
- 做法：
  - 支持参数：`quick`、`standard`、`full`、`dry-run`。
  - dry-run 只报告建议，不修改文档。
  - 命令输出统一包含“检查范围、更新结果、跳过原因”。
- 验收：
  - 用户可以明确要求只检查不修改。
  - full 模式不会无条件创建新文档，仍遵守用户或项目规范约束。

### 8. 增加文档漂移识别参考

- 目标：减少 auto-doc-sync 对文档是否需要更新的误判。
- 做法：
  - 在 `skills/auto-doc-sync/references/` 下新增判断参考。
  - 覆盖 API、配置、README、架构文档、公共注释的更新信号。
  - 保持 `SKILL.md` 精简，只在需要时加载 reference。
- 验收：
  - 快速模式仍轻量。
  - 标准/完整模式有更明确的判断依据。

## P2：跨工具支持

### 9. 为 MemPalace 召回策略增加真实案例回归集

- 目标：验证 `mempalace-recall-strategy` 能在一次弱召回后继续扩展，而不是直接进入全仓库代码搜索。
- 做法：
  - 收集 `D:\projects\serp\admin` 中 5-10 个真实问题，覆盖业务词、中文词、代码形态词、wing/room 过滤和噪声收窄。
  - 记录每个案例的 seed query、broaden query、code-shape query、置信度、覆盖度、最终入口。
  - 如果 MemPalace 工具不可用，保留为手工验证清单。
- 验收：
  - 每个案例都能说明何时继续查记忆，何时转入 `rg`。
  - README 中的默认关键词模板与案例保持一致。

### 10. 梳理 Codex 插件版本

- 目标：判断是否需要同时维护 Codex 插件或 Codex skill 包。
- 做法：
  - 对比 Claude Code plugin、Codex plugin、纯 skill 三种安装路径。
  - 明确哪些文件可复用，哪些 manifest 需要分离。
  - 避免在同一个仓库中混淆 Claude 和 Codex 的插件 schema。
- 验收：
  - README 明确当前仓库主要面向 Claude Code。
  - 如支持 Codex，提供单独安装章节或单独目录。

### 11. 提供 AGENTS.md 指令片段

- 目标：方便 Codex 或其他 agent 在非 Claude Code 环境复用路由规则。
- 做法：
  - 新增 `templates/AGENTS.task-routing.md`。
  - 内容避免 Claude Code 专有命令，保留通用路由策略。
- 验收：
  - 可直接复制到项目 `AGENTS.md`。
  - 不要求用户每次手动调用插件命令。

## P3：维护体验

### 12. 增加版本一致性检查

- 目标：避免 `.claude-plugin/plugin.json`、marketplace、README 中版本号不一致。
- 做法：
  - 新增脚本检查 manifest、marketplace、README 是否引用同一版本。
  - 后续如引入 release 流程，可自动更新版本号。
- 验收：
  - 版本不一致时本地验证失败并指出文件位置。

### 13. 增加发布检查清单

- 目标：每次推送前有固定检查路径。
- 做法：
  - 新增 `RELEASE_CHECKLIST.md` 或放入 README 开发章节。
  - 包含 plugin validate、skill quick_validate、分类器测试、安装冒烟测试。
- 验收：
  - 发布前检查不依赖个人记忆。
  - 新贡献者能按清单完成一次可验证发布。

## 暂不实现

- 不做强制拦截器：当前插件依赖 Claude Code 的 skill 触发和项目指令，不尝试劫持所有请求。
- 不替代 superpowers/TDD/systematic-debugging：本插件只做前置路由，复杂任务仍应升级到对应 workflow。
- 不在 doc-sync 中默认生成大量文档：避免为了“同步”制造维护负担。

## 下一步建议

优先实现 P0-2“一键安装脚本”和 P1-6“分类器测试”。前者改善用户安装体验，后者保证后续调整路由规则时不会回归。
