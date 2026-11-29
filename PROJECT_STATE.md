# Interview-BBS 项目持久状态与运行指南 (Project State & Operations)

> **核心原则：无论换任何对话或 AI 助手接手，绝对不从 0 开始！直接读取本文档即获知全部上下文与运行指令。**

---

## 1. 当前生产状态 (Current Snapshot)

- **线上地址**：`https://interview-bbs.vercel.app/` (Vercel 持续部署，与 main 分支联动)
- **当前真题规模**：**98 道** 纯净原子化大厂面经真题（涵盖 Google, Meta, OpenAI, Nvidia, Apple, Amazon, Anthropic 等）
- **Google 过去半年完整覆盖达成**：
  - 已彻底实现对 Google 过去 6 个月（2026-05 至 2026-11）的完整连续覆盖，共 **58 道 Google 深度真题**（包括 0-1 BFS、二叉树方向、区间涂色、Spanner 架构、YouTube 视频管道、Google Docs 协作编辑器、Googleyness 行为追问等）。
  - 过去 6 个月每一个月份均有真实大厂题目，按 `since=2026-05-26` 查询可一次性完整召回。
- **三大数据源全覆盖**：
  1. `1point3acres`：一手鲜活 Coding 变体与组内内幕
  2. `leetcode`：经典高频大厂母题与官方标准题号
  3. `glassdoor`：核心 Behavioral (BQ/LP 领导力原则) 与真实大厂系统设计
- **MCP 接入与商业门禁 (Commercial License Gate)**：
  - 线上 HTTP 端点（`https://interview-bbs.vercel.app/api/mcp`）与本地分发引擎已**全量实装 License Key 鉴权**。
  - 未经授权访问直接返回 `401 Unauthorized`，拒绝白嫖。
  - **Yong 的管理员主 Key (Master Admin Key)**：`bbs-master-yong-2026`（拥有最高权限）。
  - **客户激活码注册表**：在 `src/data/licenses.json` 中统一管理用户激活码与到期状态。

---

## 2. 核心架构与文件地图 (File & State Map)

```
/Users/yong/Workplace/interview-bbs/
├── docs/architecture.md             # 系统全景架构图与防封设计文档
├── PROJECT_STATE.md                 # 【当前文件】项目永久上下文与运维速查
├── scripts/pipeline.py              # ETL 智能提取与三维索引引擎 (Gemini 2.5 Flash)
├── src/data/seed-experiences.json   # 46 道题目的标准化主库 (Web与离线回退源)
├── src/data/indexed-sources.json    # 增量去重索引表 (已提取的帖子 URL 清单)
└── dist/mcp-stdio.mjs               # 零依赖 Muse MCP 引擎

/Users/yong/crawler/
├── crawler.py                       # 拟人化安全爬虫 (带 20 分钟时限与 Cookie 物理脱敏)
├── seen.json                        # 爬虫已抓/已见帖子 URL 去重表
├── state.json                       # 爬虫时间水位线 (watermark_since)
└── profile-run/                     # 仅含 1point3acres 的临时沙箱目录 (绝无 Google 凭证)

/Users/yong/Documents/Muse/
├── interview-experiences/*.json     # 爬虫输出的原始帖子 JSON 数据
└── crawler-record.md                # 爬虫运行台账 (水位线、各公司题量统计)
```

---

## 3. 标准日常运维命令 (Cheat Sheet)

### 步骤一：安全增量爬取（30 分钟标准人类沉浸慢读模式）
```bash
# 启动 30 分钟拟人会话 (单篇停留 20~30s，双段滚轮，满 30 分钟自动退出，单次吞下 35~45 篇)
/usr/bin/python3 /Users/yong/crawler/crawler.py --max-minutes 30 --max-pages 20
```

### 步骤二：题目智能提取与多端同步
```bash
cd /Users/yong/Workplace/interview-bbs

# 执行 ETL 提炼，自动拆解 Coding / System Design，构建索引并打包 MCP
npm run pipeline

# 提交并发布上线
git add src/data/ dist/ && git commit -m "feat(data): update interview questions" && git push origin main
```

---

## 4. 铁律与禁忌 (Hard Rules)

1. **绝对禁止拷贝整个 Chrome Profile**：
   - 绝不能把包含 Google/Gmail 主凭据的 `Cookies` 和 `Preferences` 暴露给任何 `--remote-debugging-port`。必须保持 `copy_profile()` 中的 SQLite 物理过滤（只留 1point3acres/Cloudflare，其余一律清除），否则会导致用户的 Google/Gmail 全局强制登出。
2. **严防固定时间机器人行为（防封核心）**：
   - 绝不允许配置死板的每小时或固定分钟定时任务。
   - 当前采用受控调度器 `com.yong.interview-bbs-crawler.plist`：仅在每日早 9:00~10:00 与晚 20:00~21:00 两个时间窗内，加入 1~45 分钟的随机抖动，微量抓取 3 篇（40 秒内结束），并自动串联 `pipeline.py` 与 macOS 通知。遇到人机验证或异常立即安全熔断退出。
3. **前端 UI 绝对禁止暴露内部技术术语**：
   - 网页端是纯净的用户界面，禁止出现诸如 “Supabase”、“Postgres”、“环境变量未配置” 等技术弹窗或术语。
