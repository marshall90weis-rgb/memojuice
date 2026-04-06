@AGENTS.md

## gstack

使用 `/browse` skill（来自 gstack）进行所有网页浏览。**永远不要使用 `mcp__claude-in-chrome__*` 工具。**

可用 skills：
`/office-hours`, `/plan-ceo-review`, `/plan-eng-review`, `/plan-design-review`, `/design-consultation`, `/design-shotgun`, `/design-html`, `/review`, `/ship`, `/land-and-deploy`, `/canary`, `/benchmark`, `/browse`, `/connect-chrome`, `/qa`, `/qa-only`, `/design-review`, `/setup-browser-cookies`, `/setup-deploy`, `/retro`, `/investigate`, `/document-release`, `/codex`, `/cso`, `/autoplan`, `/plan-devex-review`, `/devex-review`, `/careful`, `/freeze`, `/guard`, `/unfreeze`, `/gstack-upgrade`, `/learn`

如果 gstack skills 不工作，运行以下命令构建二进制并注册 skills：
```bash
cd .claude/skills/gstack && ./setup
```

## Design System

在做任何视觉或 UI 决策前，必须先读 DESIGN.md。

所有字体选择、色彩、间距和视觉方向都在 DESIGN.md 中定义。未经明确用户确认，不得偏离。

在 QA 模式下，标记任何不符合 DESIGN.md 的代码。
