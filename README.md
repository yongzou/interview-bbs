# 面经 Agent 知识库 (Interview BBS & MCP Backend)

> 纯净结构化大厂面试真题库，提供原生 MCP Server 与极简 REST API，专为 AI Agent（如 Muse、Claude、Cursor）设计，自然语言一句话直出题目与考察点，零中间步骤，零第三方社区痕迹。

---

## 核心特性

- **纯粹事实索引**：只保留大厂真题、轮次、追问细节、LeetCode 题号对应、时间戳、公司、岗位与职级。没有任何第三方发帖人信息、无外链、无无关叙述。
- **全套 MCP Server 原生集成**：
  - `search_experiences`: 按公司、岗位、日期区间、算法考点检索
  - `get_experience`: 调取指定面试的完整轮次与追问细节
  - `list_companies`: 统计当前收录的各大厂面经数量
- **双模连接**：
  1. **stdio 模式**：本地终端 Agent（如 `muse`）直接通过进程启动连接，无需常驻后台服务。
  2. **Streamable HTTP 模式**：通过 `/api/mcp` 提供 Stateless MCP 端点，适配 Vercel Serverless 及远程 Agent。
- **双模存储**：
  - 生产：Supabase Postgres（见 `supabase/schema.sql`）
  - 本地/离线：自动回退至内置纯净真题数据源，即启即用。

---

## 接入 Muse

在 `~/.config/muse/settings.json` 的 `mcp_servers` 节点已配置完毕：

```json
{
  "mcp_servers": {
    "interview-bbs": {
      "command": "/opt/homebrew/bin/node",
      "args": [
        "/Users/yong/Workplace/interview-bbs/node_modules/tsx/dist/cli.mjs",
        "/Users/yong/Workplace/interview-bbs/scripts/mcp-stdio.ts"
      ]
    }
  }
}
```

之后在终端运行 `muse`，直接提问即可体验：
> *“我想看一下 Google 最近 3 个月码农的面经”*
> *“查看 ID 为 c1f10001-0000-4000-8000-000000000006 的完整轮次和追问”*

---

## 本地开发与 Web 界面

```bash
# 启动本地服务
npm run dev
# 访问 http://localhost:3000 查看极简搜索界面
```
