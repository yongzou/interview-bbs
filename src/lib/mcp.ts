import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { searchExperiences, getExperienceById, getCompanyStats, addExperience } from './db';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'interview-bbs',
    version: '1.0.0',
  });

  // 1. search_experiences: 结构化面经查询 (完全公开，对外展示 100% 匿名无用户信息)
  server.tool(
    'search_experiences',
    '搜索大厂真实面试真题。支持按公司、岗位（如 SWE/码农）、开始日期(since)、截止日期(until)、算法考点过滤，或传入 submitter_id 检索自己上传过的题目。公开展示时绝无任何用户信息。',
    {
      company: z.string().optional().describe('目标公司名，如 google, meta, openai, anthropic, nvidia'),
      role: z.string().optional().describe('岗位类型，如 SWE, SDE, 码农, ML Engineer, Intern, FDE'),
      since: z.string().optional().describe('查询起始日期 ISO 格式 (YYYY-MM-DD)，如 2026-08-26（计算过去3个月）'),
      until: z.string().optional().describe('查询截止日期 ISO 格式 (YYYY-MM-DD)'),
      topic: z.string().optional().describe('算法或系统设计关键词，如 line sweep, greedy, bfs, system design, tdd, tree'),
      submitter_id: z.string().optional().describe('可选。输入您提交题目时填写的识别码，可查看自己上传的所有题目'),
      limit: z.number().optional().default(10).describe('最多返回的条目数量，默认 10'),
    },
    async (args) => {
      const { company, role, since, until, topic, submitter_id, limit = 10 } = args;
      const res = await searchExperiences({ company, role, since, until, topic, submitter_id, limit });

      if (res.items.length === 0) {
        let msg = '未检索到符合条件的真实面经记录。';
        if (submitter_id) {
          msg = `未找到与标识符 "${submitter_id}" 相关的提交记录。`;
        } else if (company) {
          msg += ` 当前题库中暂无 ${company} 在所选条件下的面经。`;
        }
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

        // 严格遵循：展示内容中没有任何用户信息，只有题目与纯粹事实
        return `### ${idx + 1}. ${item.title} (${item.company.toUpperCase()})
- **岗位/职级**: ${item.role} ${item.level ? `(${item.level})` : ''}
- **面试日期**: ${dateStr}${tagsStr}
- **核心概述**: ${item.summary}
- **核心题目清单**:
${questionsList}${lcStr}
- **获取完整轮次详情 ID**: \`${item.id}\``;
      });

      let header = submitter_id
        ? `【我的提交】共找到您上传的 ${res.total} 篇题目记录：\n\n`
        : `共检索到 ${res.total} 条面经（本次展示前 ${res.items.length} 条）：\n\n`;

      let footer = '';
      if (res.excluded_no_date > 0) {
        footer = `\n\n> ℹ️ **说明**：按日期筛选条件，本次排除了 ${res.excluded_no_date} 条未标注日期的面经。可通过不传 since/until 查看全量。`;
      }

      return {
        content: [{ type: 'text', text: header + formatted.join('\n\n---\n\n') + footer }],
      };
    }
  );

  // 2. submit_experience: 通过 MCP 往里更新上传新的题目
  server.tool(
    'submit_experience',
    '【写功能】向公开面经题库提交新的一场面试真题。题库对外展示时 100% 匿名（无用户信息），但您可以传入 submitter_id（自定义识别码），方便日后随时检索出自己提交过的题目。',
    {
      company: z.string().describe('公司名称，如 google, meta, openai, anthropic, stripe 等'),
      role: z.string().describe('岗位类型，如 SWE, SDE, ML Engineer, Data Engineer, Frontend'),
      level: z.string().optional().describe('职级，如 L4, L5, E5, E6, Senior, Intern'),
      interview_date: z.string().optional().describe('面试日期 (YYYY-MM-DD)'),
      title: z.string().optional().describe('面经标题，如 Google SWE L5 面经（留空则自动生成）'),
      summary: z.string().describe('题目核心概述，用一两句话说明考了什么'),
      rounds: z.array(
        z.object({
          name: z.string().describe('轮次名称，如 Round 1: Coding (动态规划) 或 System Design'),
          questions: z.array(z.string()).describe('该轮详细题目描述与输入输出'),
          follow_ups: z.array(z.string()).optional().describe('面试官后续追问与扩展问题'),
        })
      ).describe('面试全套轮次与考题详情'),
      questions: z.array(z.string()).describe('提炼出的考点或题目核心点列表，供检索'),
      leetcode_refs: z.array(z.string()).optional().describe('对应的 LeetCode 题号与题目，如 ["1109 Corporate Flight Bookings"]'),
      tags: z.array(z.string()).optional().describe('标签列表，如 ["coding", "dp", "system-design"]'),
      submitter_id: z.string().optional().describe('您的个人专属识别码（如用户名、任意密钥或字符串）。用于日后调取自己上传的所有面经，对外绝不公开展示。'),
    },
    async (args) => {
      const created = await addExperience(args);

      let msg = `✅ 面试真题已成功录入公开知识库！\n\n`;
      msg += `- **分配 ID**: \`${created.id}\`\n`;
      msg += `- **标题**: ${created.title}\n`;
      msg += `- **公司/岗位**: ${created.company.toUpperCase()} - ${created.role} ${created.level ? `(${created.level})` : ''}\n`;
      msg += `- **收录轮次数**: ${created.rounds.length} 轮\n`;
      msg += `\n> 🔒 **隐私提示**：本条目在公开题库中为纯净匿名状态，不显示任何用户身份信息。\n`;
      if (args.submitter_id) {
        msg += `> 🔑 **本人检索**：您可以随时通过 \`my_submissions(submitter_id="${args.submitter_id}")\` 调出您所上传的所有题目。`;
      } else {
        msg += `> 💡 **小贴士**：若在提交时附带 \`submitter_id\`，可随时凭该标识一键查看自己上传的全部题目。`;
      }

      return {
        content: [{ type: 'text', text: msg }],
      };
    }
  );

  // 3. my_submissions: 专属检索自己上传的题目
  server.tool(
    'my_submissions',
    '根据您在上传题目时设置的 submitter_id，一键检索出所有由您提交的大厂面试真题。',
    {
      submitter_id: z.string().describe('您在提交时填写的专属标识符/识别码'),
    },
    async ({ submitter_id }) => {
      const res = await searchExperiences({ submitter_id });
      if (res.items.length === 0) {
        return {
          content: [{ type: 'text', text: `未找到与识别码 "${submitter_id}" 相关的上传记录。` }],
        };
      }

      const list = res.items.map((item, idx) => {
        return `### ${idx + 1}. ${item.title} (${item.company.toUpperCase()})
- **ID**: \`${item.id}\`
- **岗位/职级**: ${item.role} ${item.level ? `(${item.level})` : ''}
- **面试日期**: ${item.interview_date || '未标注'}
- **考题概括**: ${item.summary}
- **包含轮次**: ${item.rounds.map((r) => r.name).join(' | ')}`;
      });

      return {
        content: [{ type: 'text', text: `您（识别码: \`${submitter_id}\`）共上传了 ${res.total} 篇题目：\n\n` + list.join('\n\n---\n\n') }],
      };
    }
  );

  // 4. get_experience: 获取指定面经的完整轮次与追问细节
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
${item.leetcode_refs?.length ? `- **相关题库**: ${item.leetcode_refs.join(', ')}\n` : ''}
### 概要
${item.summary}

### 全套轮次与考题详情
${roundsText}`;

      return {
        content: [{ type: 'text', text: resultText }],
      };
    }
  );

  // 5. list_companies: 列出所有收录公司及题目统计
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
