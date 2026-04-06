# Design System — MemoJuice

## Product Context
- **What this is:** AI 创业/副业想法分析工具，三个角色提供不同视角的结构化反馈
- **Who it's for:** 副业创赛者——有主业但想探索副业方向的人，利用碎片时间思考
- **Space/industry:** Consumer AI / Productivity / Side Hustle
- **Project type:** Mobile-first web app（PWA）
- **Status:** 闪电验证期——快速发给10个用户，一周内收集角色偏好数据

## Aesthetic Direction
- **Direction:** Utilitarian Dark + Neon Signal
- **Decoration level:** Intentional — 克制装饰，色彩做主要工作
- **Mood:** 深夜写 side project 的那种专注感。黑色工作台，一盏灯。每个角色有自己的颜色语言，像在和真实的人对话，不是用模板软件。
- **Closest reference:** Keep（深色卡片）× Vercel（volt accent）× Linear（数据密度）

## Typography

- **Display/Hero:** `Inter` ExtraBold/Bold（800/700）— 现有系统。验证期可接受，未来升级候选：Satoshi 或 General Sans
- **Body:** `Inter` Regular/Medium（400/500）— 清晰，中文混排友好
- **UI/Labels:** `Inter` — 与 Body 同族，`font-size: 11px, letter-spacing: 0.1em, text-transform: uppercase`
- **Code/Mono:** `JetBrains Mono` — 用于数据展示、API 输出等技术内容
- **Loading:** Google Fonts CDN（`Inter` 已通过 Next.js `next/font` 加载）

### Type Scale
| Level | Size | Weight | Usage |
|-------|------|--------|-------|
| hero | 30px / 1.875rem | 800 | 品牌名、主标题 |
| h1 | 24px / 1.5rem | 700 | 页面标题 |
| h2 | 20px / 1.25rem | 700 | 卡片标题、section 标题 |
| body-lg | 16px / 1rem | 500 | 主要内容 |
| body | 14px / 0.875rem | 400 | 次级内容 |
| body-sm | 13px / 0.8125rem | 400 | 说明文字 |
| label | 11px / 0.6875rem | 500 | 大写标签（tracking: 0.1em）|

### Letter Spacing
- Headings: `-0.025em`（negative tracking，增加质感）
- Labels: `0.1em`（大写 + 正字距，提高可读性）

## Color

- **Approach:** Expressive signal — 背景克制，accent 鲜明，角色色彩系统化

### Core Palette

| Token | Hex | Usage |
|-------|-----|-------|
| `charcoal` | `#242526` | 主背景 |
| `charcoal-light` | `#2D2E30` | 卡片/Surface |
| `charcoal-dark` | `#1A1B1C` | 深层背景 |
| `volt` | `#CEFA05` | 主 accent，CTA，高亮 |
| `volt-dark` | `#B8E004` | Volt hover 状态 |
| `volt-muted` | `#E8FD7A` | Volt 低强度变体 |
| `keep-purple` | `#584F60` | 次要 UI 元素 |

### Persona Colors

| Persona | Main | Light | Dark | Emotion |
|---------|------|-------|------|---------|
| Christal | `#A78BFA` | `#C4B5FD` | `#7C3AED` | 鼓励、温暖 |
| Jason | `#34D399` | `#6EE7B7` | `#059669` | 数据、成长 |
| Marshall | `#F59E0B` | `#FCD34D` | `#D97706` | 批判、深度 |

### Text Colors
| Role | Value | Context |
|------|-------|---------|
| Primary | `white` | 深色背景上的主要文字 |
| Secondary | `white/60` | 次级文字 |
| Muted | `white/40` | 说明、placeholder |
| Disabled | `white/25` | 禁用状态 |

### Dark Mode
Volt 在深色背景上的对比度：#CEFA05 on #242526 = **12.1:1**（超过 WCAG AAA）。

Text on charcoal: white at full opacity = **18.5:1**（AAA）。

## Spacing

- **Base unit:** 4px
- **Density:** Comfortable（移动端，手指触摸目标最小 44px）

### Scale
| Token | Value | Usage |
|-------|-------|-------|
| 2xs | 2px | 细节间距 |
| xs | 4px | 紧凑间距 |
| sm | 8px | 小间距 |
| md | 16px | 标准间距 |
| lg | 24px | 段落间距 |
| xl | 32px | Section 间距 |
| 2xl | 48px | 大段间距 |
| 3xl | 64px | 页面顶部空间 |

## Layout

- **Approach:** Mobile-first single column，内容宽度约束在 `max-w-lg`（512px）
- **Grid:** 单列，px-5（20px 边距）
- **Max content width:** `512px`（`max-w-lg mx-auto`）
- **Bottom nav:** 固定底部导航 72px（`--spacing-nav`），页面内容有对应 `pb-[72px]`

### Border Radius
| Token | Value | Usage |
|-------|-------|-------|
| card | 16px | 卡片、主要容器 |
| btn | 12px | 按钮 |
| pill | 9999px | 标签、角色徽章 |

## Motion

- **Approach:** Intentional — 过渡动画增强感知，不装饰
- **Primary easing:** `cubic-bezier(0.16, 1, 0.3, 1)`（ease-out-expo，快入慢出，有弹性感）
- **Standard easing:** `ease-out` 进入，`ease-in` 退出，`ease-in-out` 移动

### Duration Scale
| Level | Duration | Usage |
|-------|----------|-------|
| micro | 50-100ms | 颜色、边框变化 |
| short | 150-200ms | 按钮状态、hover |
| medium | 250-300ms | 页面元素进入（`slide-up`、`scale-in`）|
| long | 400-700ms | 页面切换、Stage 转换 |

### Named Animations
- `slide-up`: `translateY(16px) → 0`，用于卡片进入
- `scale-in`: `scale(0.92) → 1`，用于弹出元素
- `pulse-ring`: 录音状态指示器
- `waveform`: 音频波形动画

## Glow System

角色颜色与 Volt accent 通过 `box-shadow` 产生辉光效果，传递能量感：

| Token | Value |
|-------|-------|
| `shadow-volt` | `0 0 24px rgb(206 250 5 / 0.4)` |
| `shadow-christal` | `0 0 24px rgb(167 139 250 / 0.35)` |
| `shadow-jason` | `0 0 24px rgb(52 211 153 / 0.35)` |
| `shadow-marshall` | `0 0 24px rgb(245 158 11 / 0.35)` |

## Component Patterns

### Buttons
- **Primary (Volt):** `bg-volt text-charcoal font-bold rounded-btn py-4` — 唯一全宽 CTA
- **Secondary:** `bg-white/5 border border-white/10 text-white rounded-btn` — 次级操作
- **Ghost:** `text-white/60 hover:text-white` — 链接型操作

### Cards
- **Dark card:** `bg-charcoal-light border border-white/5 rounded-card`
- **Persona card:** 使用各角色的 color + glow，活跃时 `border-current bg-current/10`

### States
- Loading: 三点动画（`scale + opacity`），角色色彩
- Error: `text-red-400`，在 Stage 'text' 时显示在输入框下方
- Disabled: `opacity-40 cursor-not-allowed`

## Deliberate Risks

这套设计做了两个刻意的偏离：

1. **Volt (#CEFA05) 作为主 Accent** — 这个颜色在国内 B 端 / AI 工具里极少见（大多数用蓝色/紫色）。对副业创赛者来说，这种"叛逆"的颜色语言与"打破职场常规去做副业"的心智一致。成本：部分用户可能觉得太刺眼。

2. **三角色各自独立的颜色身份** — 大多数 AI 工具用统一的品牌色。这里每个 AI 有自己的颜色、辉光、阴影，像真实的人一样有个性。这个设计决定强化了"合伙人"的心智，而不是"工具"的心智。成本：颜色体系更复杂，设计维护成本略高。

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-04-06 | Initial design system formalized | 正式化现有实现，基于 /office-hours + 验证期状态 |
| 2026-04-06 | 保留 Inter 作为主字体 | 验证期，速度优先。后续考虑 Satoshi/General Sans 升级 |
| 2026-04-06 | Volt (#CEFA05) 确认为主 Accent | 与副业/反传统心智契合，对比度 12.1:1 超 WCAG AAA |
| 2026-04-06 | PersonaSelector 改用 tagline 替换 zodiac | 降低用户选择摩擦，提高价值主张清晰度 |

## Future Upgrades (Post-Validation)

当验证期结束、进入 Approach B 时考虑：

- **字体升级:** Inter → Satoshi（Display）+ Instrument Sans（Body）
- **浅色模式:** 目前纯深色，后续可加浅色 Surface for iOS 用户
- **微交互:** 角色切换时的页面转场，目前是瞬间切换
- **Persona Card 扩展:** 每个角色的背景纹理/图案，增强个性感
