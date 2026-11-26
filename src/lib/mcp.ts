import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { searchExperiences, getExperienceById, getCompanyStats } from './db';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'interview-bbs',
    version: '1.0.0',
  });

  // 1. search_experiences: 结构化面经查询
  server.tool(
    'search_experiences',
    '搜索各大厂真实面经题目。支持按公司、岗位（如 SWE/码农）、开始日期(since)、截止日期(until)、算法考点或关键词过滤。',
    {
      company: z.string().optional().describe('目标公司名（小写或大写），如 google, meta, openai, anthropic, nvidia'),
      role: z.string().optional().describe('岗位类型，如 SWE, SDE, 码农, ML Engineer, Intern, FDE'),
      since: z.string().optional().describe('查询起始日期 ISO 格式 (YYYY-MM-DD)，如 2026-08-26（计算过去3个月）'),
      until: z.string().optional().describe('查询截止日期 ISO 格式 (YYYY-MM-DD)'),
      topic: z.string().optional().describe('算法或系统设计关键词，如 line sweep, greedy, bfs, system design, tdd, tree'),
      limit: z.number().optional().default(10).describe('最多返回的条目数量，默认 10'),
    },
    async (args) => {
      const { company, role, since, until, topic, limit = 10 } = args;
      const res = await searchExperiences({ company, role, since, until, topic, limit });

      if (res.items.length === 0) {
        let msg = '未检索到符合条件的真实面经记录。';
        if (company) msg += ` 当前题库中暂无 ${company} 在所选条件下的面经。`;
        if (res.excluded_no_date > 0) {
          msg += `\n（注：排除了 ${res.excluded_no_date} 条未记录明确面试日期的条目）`;
        }
        return {
          content: [{ type: 'text', text: msg }],
        };
      }

      const formatted = res.items.map((item, idx) => {
        const dateStr = item.interview_date ? item.interview_date : '日期未标注';
        const lcStr = item.leetcode_refs?.length ? `\n- **相关 LeetCode**: ${item.leetcode_refs.join(', ')}` : '';
        const questionsList = item.questions.map((q) => `  * ${q}`).join('\n');
        const tagsStr = item.tags?.length ? ` [${item.tags.join(', ')}]` : '';

        return `### ${idx + 1}. ${item.title} (${item.company.toUpperCase()})
- **岗位/职级**: ${item.role} ${item.level ? `(${item.level})` : ''}
- **面试日期**: ${dateStr}${tagsStr}
- **核心概述**: ${item.summary}
- **核心题目清单**:
${questionsList}${lcStr}
- **获取完整轮次详情 ID**: \`${item.id}\``;
      });

      let header = `共检索到 ${res.total} 条面经（本次展示前 ${res.items.length} 条）：\n\n`;
      let footer = '';
      if (res.excluded_no_date > 0) {
        footer = `\n\n> ℹ️ **说明**：按日期筛选条件，本次排除了 ${res.excluded_no_date} 条未标注日期的面经。可通过不传 since/until 查看全量。`;
      }

      return {
        content: [{ type: 'text', text: header + formatted.join('\n\n---\n\n') + footer }],
      };
    }
  );

  // 2. get_experience: 获取指定面经的完整轮次与追问细节
  server.tool(
    'get_experience',
    '根据面经 ID 获取该场面试的完整所有轮次题目、代码输入输出示例、面试官追问 (Follow-up) 与考察深度细节。',
    {
      id: z.string().describe('面经条目 UUID'),
    },
    async ({ id }) => {
      const item = await getExperienceById(id);
      if (!item) {
        return {
          content: [{ type: 'text', text: `未找到 ID 为 "${id}" 的面经记录。` }],
        };
      }

      const roundsText = item.rounds
        .map((r, i) => {
          const qText = r.questions.map((q) => `  - ${q}`).join('\n');
          const fuText = r.follow_ups?.length
            ? `\n  **面试官追问/深度考察**:\n` + r.follow_ups.map((f) => `  - ${f}`).join('\n')
            : '';
          return `#### 第 ${i + 1} 轮: ${r.name}\n${qText}${fuText}`;
        })
        .join('\n\n');

      const dateStr = item.interview_date || '未记录日期';
      const resultText = `## ${item.title}
- **公司**: ${item.company.toUpperCase()}
- **岗位**: ${item.role} ${item.level ? `(${item.level})` : ''}
- **面试日期**: ${dateStr}
- **标签**: ${item.tags.join(', ')}
${item.leetcode_refs.length ? `- **相关题库**: ${item.leetcode_refs.join(', ')}\n` : ''}
### 概要
${item.summary}

### 全套轮次与考题详情
${roundsText}`;

      return {
        content: [{ type: 'text', text: resultText }],
      };
    }
  );

  // 3. list_companies: 列出所有收录公司及题目统计
  server.tool(
    'list_companies',
    '列出面经库目前收录的所有公司名称及对应的面经篇数。',
    {},
    async () => {
      const stats = await getCompanyStats();
      const list = stats.map((s) => `- **${s.company.toUpperCase()}**: ${s.count} 篇`).join('\n');
      return {
        content: [{ type: 'text', text: `题库收录公司概览（共 ${stats.length} 家公司）：\n\n${list}` }],
      };
    }
  );

  return server;
}
