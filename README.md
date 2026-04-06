# MemoJuice

输入你的副业/创业想法，三个 AI 合伙人从不同角度给你分析。

- **Christal** — 15分钟行动计划，鼓励型
- **Jason** — 市场数据 + ROI 预测（使用实时搜索）
- **Marshall** — 第一原则拆解假设

> 验证期：零注册，直接用。目标是一周内验证哪个角色对副业创赛者最有价值。

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.local.example .env.local
# 填写 API keys（见下方说明）

# 3. 启动开发服务器
npm run dev
# 打开 http://localhost:3000
```

## 环境变量配置

| 变量 | 必需 | 说明 |
|------|------|------|
| `DEEPSEEK_API_KEY` | **是** | 三个角色全部使用 DeepSeek（申请：platform.deepseek.com）|
| `NEXT_PUBLIC_SUPABASE_URL` | **是** | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | **是** | Supabase anon key |
| `TAVILY_API_KEY` | 否 | Jason 的实时市场数据（无则跳过搜索） |
| `DEEPSEEK_MODEL` | 否 | 默认 `deepseek-chat`（V3），可改为 `deepseek-reasoner`（R1）|
| `DEEPSEEK_REASONER_FOR_MARSHALL` | 否 | `true` 则 Marshall 单独用 R1 深度推理 |
| `UPSTASH_REDIS_REST_URL` | 否 | Cookie 限流（10人验证期可不配）|
| `UPSTASH_REDIS_REST_TOKEN` | 否 | 同上 |

## Supabase 配置

1. 创建 Supabase 项目
2. 在 SQL Editor 运行以下建表语句：

```sql
create table memos (
  id uuid default gen_random_uuid() primary key,
  transcript text not null,
  persona_id text not null,
  user_id uuid,
  created_at timestamptz default now()
);

create table insights (
  id uuid default gen_random_uuid() primary key,
  memo_id uuid references memos(id),
  persona_id text not null,
  content jsonb not null,
  created_at timestamptz default now()
);

-- 验证期：允许匿名写入
alter table memos enable row level security;
alter table insights enable row level security;
create policy "anon insert" on memos for insert to anon with check (true);
create policy "anon insert" on insights for insert to anon with check (true);
```

## 验证指标（一周后查看）

```sql
-- 哪个角色被选最多？
select persona_id, count(*) from memos group by persona_id order by count desc;

-- 平均 AI 响应时间
select persona_id,
  avg((content->'_analytics'->>'api_duration_ms')::int) as avg_ms
from insights group by persona_id;
```

## 技术栈

- **Next.js 16** (App Router)
- **Tailwind CSS v4**
- **Framer Motion** — 页面过渡动画
- **Supabase** — 数据存储 + 分析埋点
- **Upstash** — Cookie-based 速率限制（可选）
- **DeepSeek V3/R1** — 三个 AI 角色全部使用
- **Tavily** — Jason 的实时市场数据（可选）

## 开发命令

```bash
npm run dev        # 启动开发服务器（http://localhost:3000）
npm run build      # 生产构建
npm test           # 运行测试（Vitest）
npm run test:watch # 监听模式
```
