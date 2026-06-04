# Task Complexity Router Claude Code Plugin

This plugin helps Claude Code choose a proportional workflow before coding: lightweight handling for small safe tasks, full superpowers-style workflow for uncertain or risky tasks.

## Test Locally

```powershell
claude --plugin-dir D:\projects\tools\task-complexity-router-claude-plugin
```

Inside Claude Code:

```text
/task-complexity-router:route fix typo in settings label
```

## Persistent Local Use

Copy this folder to:

```text
%USERPROFILE%\.claude\skills\task-complexity-router
```

Then start a new Claude Code session or run:

```text
/reload-plugins
```

## Entrypoints

- Command: `/task-complexity-router:route <task>`
- Skill: `/task-complexity-router:task-complexity-router`
- CLI helper: `node skills/task-complexity-router/scripts/classify-task.mjs --text "小bug 改几行代码" --files 1`
