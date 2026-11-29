# 面经 Agent 知识库 (Interview BBS & MCP Backend)

> 纯净结构化大厂面试真题库，三网合一（一亩三分地一手真题 + LeetCode 高频母题 + Glassdoor 核心 BQ），专为 AI Agent（Meta Muse、Claude、Cursor）设计，一句话直出题目与考察点，零中间步骤，零第三方痕迹。

---

## 一、 如何让 Meta Muse 帮你全自动跑？

Meta Muse 已经与本项目**深度原生打通**！你甚至不需要记任何复杂的终端命令，直接在终端对 Muse 说人话即可：

### 1. 让 Muse 帮你采集与更新题库
在终端里敲：
```bash
muse "帮我跑一下面试题增量爬虫和 pipeline 提取，有新题就 commit 提交推送到 GitHub"
```
Muse 会自动按照防封规范启动本地拟人爬虫、清洗题目并完成线上部署！

### 2. 让 Muse 给你当 1:1 大厂主面试官
在终端里敲：
```bash
muse "调用 interview-bbs 的 get_mock_interview 工具，给我生成一套 Amazon SDE II 的全套真实面试题并带我 Mock"
```
Muse 会自动按大厂规范调出：
- **第 1 轮**：Coding 真题（带边界与复杂度要求）
- **第 2 轮**：System Design 工业架构题
- **第 3 轮**：Amazon 领导力原则（LP）行为面试追问

### 3. 让 Muse 检索指定考点或公司
```bash
muse "查一下 Google 最近考了哪些 0-1 BFS 或图论的真题"
```

---

## 二、 手动运行极简两步法 (Cheat Sheet)

如果你想自己手动跑，整个系统只有极其简单的两步：

### 第 1 步：运行安全拟人爬虫（带 30 分钟时限与长尾停顿）
```bash
# 自动慢读 30 分钟，抓取 25~35 篇大厂真题后安全退出
/usr/bin/python3 /Users/yong/crawler/crawler.py
```

### 第 2 步：智能提炼、三维索引与多端同步
```bash
cd /Users/yong/Workplace/interview-bbs

# 执行 AI 提取，自动拆解 Coding / System Design，打包 MCP
npm run pipeline

# 提交并发布上线
git add src/data/ dist/ && git commit -m "feat(data): update interview questions" && git push origin main
```

---

## 三、 核心架构与核心文件地图

- **题库主库（81题）**：`src/data/seed-experiences.json`
- **永久状态档案**：`PROJECT_STATE.md`
- **防封安全爬虫**：`scripts/crawler.py` (镜像备份) 与 `/Users/yong/crawler/crawler.py`
- **ETL 提取管道**：`scripts/pipeline.py` (基于 Gemini 2.5 Flash)
- **零依赖 Muse MCP 引擎**：`dist/mcp-stdio.mjs`
- **线上生产地址**：`https://interview-bbs.vercel.app/`
- **Muse 配置文件**：`~/.config/muse/settings.json`（已绑定你的管理员 Key：`bbs-master-yong-2026`）
