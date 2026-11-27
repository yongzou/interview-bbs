# 1point3acres 面经抓取与智能题库 Pipeline 架构文档

本文档详细记录了系统完整的数据流向、防封机制、智能提取与多端同步架构。

---

## 一、 系统全景数据流架构 (End-to-End Pipeline)

```mermaid
flowchart TD
    subgraph S1["1. 拟人化爬虫层 (Anti-Ban Crawler)"]
        A1["macOS Chrome 数据库<br/>(只读读取 Cookies)"] --> A2["Cookie 物理净化沙箱<br/>(剔除 Google/Gmail，仅留 13 个 1p3a Cookie)"]
        A2 --> A3["Playwright CDP 驱动<br/>(独立干净实例，端口 9226)"]
        A3 --> A4["列表页轻量扫描<br/>(仅凭标题匹配大厂，不点无用详情)"]
        A4 --> A5["20分钟慢读模式<br/>(单篇停留 20~30s，双段滚轮模拟)"]
        A5 --> A6["原始数据写入<br/>~/Documents/Muse/interview-experiences/*.json"]
    end

    subgraph S2["2. 智能提炼与清洗层 (ETL & Extraction)"]
        A6 --> B1["ETL 过滤引擎 (scripts/pipeline.py)"]
        B1 --> B2{"是否包含技术真题？"}
        B2 -- 否: 纯时间线/催进度/八卦 --> B3["自动过滤 (降噪 30%)"]
        B2 -- 是 --> B4["Gemini 2.5 Flash 智能提取<br/>(原子化分解 Coding / System Design)"]
    end

    subgraph S3["3. 三维索引与多端消费 (Indexing & Sync)"]
        B4 --> C1["三维索引构建器<br/>• 公司 (标准化标签)<br/>• 职位/级别 (SWE/MLE/E5/E6)<br/>• 考察日期 (YYYY-MM-DD 倒序)"]
        C1 --> D1["已处理去重记录<br/>src/data/indexed-sources.json"]
        C1 --> D2["Web 前端种子库<br/>src/data/seed-experiences.json<br/>(Vercel 线上展示)"]
        C1 --> D3["Meta Muse CLI / MCP<br/>dist/mcp-stdio.mjs<br/>(零依赖单文件 Bundle)"]
    end
```

---

## 二、 爬虫防封与账号安全设计 (Anti-Ban Architecture)

为解决“封号”与“Gmail 天天被强退”两大隐患，爬虫采用了严格的安全分层：

```mermaid
flowchart LR
    subgraph Privacy["Cookie 隔离 (保住 Gmail)"]
        P1["Chrome Default Profile<br/>(3,400+ 个 Cookies)"] --> P2["SQLite 物理过滤器<br/>DELETE WHERE host NOT LIKE 1point3acres"]
        P2 --> P3["干净沙箱 Cookies (仅 13 个)<br/>零 Google 凭证，Google 安全机制零感知"]
    end

    subgraph Human["拟人行为 (保住一亩三分地账号)"]
        H1["智能长尾随机停留<br/>• 65%: 20~30s 标准阅读<br/>• 15%: 50~75s 偶发深度精读 (约1分钟)<br/>• 20%: 15~20s 快速浏览"] --> H2["真实多段滚动与回滚 (模拟反复复核题意)"]
        H2 --> H3["单次 30 分钟硬上限<br/>(抓 25~35 篇即自动退出)"]
        H3 --> H4["熔断器 (Circuit Breaker)<br/>遇验证码或限制 0 秒自杀"]
    end
```

### 关键防封机制解析：
1. **Cookie 物理脱敏**：绝不把 Google 账号主 Token 暴露给带有 `--remote-debugging-port` 的实例。Gmail、YouTube 等设备绑定会话完全不受影响。
2. **列表页提前拦截**：未命中目标公司（Google、Meta、OpenAI、Nvidia、Apple、Amazon）的帖子绝不点进详情页，避免 90% 的无意义阅读配额消耗。
3. **沉浸式慢读模型**：通过单篇 20~30 秒停留配合滚轮滑动，满足 Cloudflare 生物探针时长校验，RPS（每秒请求数）平滑稳定。

---

## 三、 时间水位线与断点回填机制 (Watermark Sliding Window)

```mermaid
flowchart LR
    W1["当前时间水位线<br/>state.json (2026-11-10)"] --> W2["下一轮扫描区间<br/>(2026-11-10 往回回退 10 天至 2026-10-31)"]
    W2 --> W3["跳过 seen.json 中已爬 URL"]
    W3 --> W4["抓取新匹配帖子并更新 seen.json"]
    W4 --> W5["水位线后退至 2026-10-31<br/>写入 crawler-record.md"]
    W5 --> W6{"是否到达半年前<br/>(2026-05-26)？"}
    W6 -- 否 --> W2
    W6 -- 是 --> W7["回填完成：切换为每日只扫最新贴模式"]
```

- **去重存储**：[seen.json](file:///Users/yong/crawler/seen.json) 记录所有已爬 URL，任何帖子绝不重复点开。
- **进度追踪**：[crawler-record.md](file:///Users/yong/Documents/Muse/crawler-record.md) 本地即时记录当前覆盖日期与各公司真题统计。
- **回填目标**：步进式切片回退，2~3 天内无风险补全最近半年所有大厂真题。
