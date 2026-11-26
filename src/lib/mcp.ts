import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { searchExperiences, getExperienceById, getCompanyStats, addExperience } from './db';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'interview-bbs',
    version: '1.0.0',
  });

  // 1. search_experiences: 结构化面经查询 (直接返回真实考题与追问，绝无 UUID 或多余元信息)
  server.tool(
    'search_experiences',
    '搜索各大厂真实面试题目。支持按公司、岗位（如 Software Engineer / SWE / 码农）、考点或时间区间过滤。直接返回纯粹的题目描述、各轮次考点与面试官追问。',
    {
      company: z.string().optional().describe('目标公司名，如 google, meta, openai, anthropic, nvidia'),
      role: z.string().optional().describe('标准岗位类型，如 Software Engineer, SWE, 码农, Machine Learning Engineer, Mobile Engineer'),
      since: z.string().optional().describe('查询起始时间 (YYYY-MM-DD)，内部用于时间切片计算，如过去3个月'),
      until: z.string().optional().describe('查询截止时间 (YYYY-MM-DD)'),
      topic: z.string().optional().describe('算法或考点关键词，如 line sweep, greedy, bfs, system design, tdd, tree, dp'),
      submitter_id: z.string().optional().describe('可选。输入提交时填写的识别码，可查看自己上传的所有题目'),
      limit: z.number().optional().default(10).describe('最多返回的题目套数，默认 10'),
    },
    async (args) => {
      const { company, role, since, until, topic, submitter_id, limit = 10 } = args;
      const res = await searchExperiences({ company, role, since, until, topic, submitter_id, limit });

      if (res.items.length === 0) {
        let msg = '未检索到符合条件的题目。';
        if (submitter_id) {
          msg = `未找到与标识符 "${submitter_id}" 相关的提交题目。`;
        } else if (company) {
          msg += ` 题库中暂无 ${company.toUpperCase()} 在该条件下的面试题目。`;
        }
        return {
          content: [{ type: 'text', text: msg }],
        };
      }

      // 彻底去掉 UUID 和多余指令，直接展示真题内容与追问！
      const formatted = res.items.map((item, idx) => {
        const roleStr = item.level ? `${item.role} (${item.level})` : item.role;

        // 拼接各轮次的题目与追问
        const roundsContent = item.rounds
          .map((r) => {
            const qs = r.questions.map((q) => `  * ${q}`).join('\n');
            const fus = r.follow_ups?.length
              ? `\n  * **面试官追问**: ` + r.follow_ups.join('；')
              : '';
            return `- **${r.name}**:\n${qs}${fus}`;
          })
          .join('\n');

        return `### ${idx + 1}. [${item.company.toUpperCase()}] ${roleStr}
${roundsContent}`;
      });

      let header = submitter_id
        ? `【本人提交】共检索到您上传的 ${res.total} 套题目：\n\n`
        : `共检索到 ${res.total} 套题目：\n\n`;

      return {
        content: [{ type: 'text', text: header + formatted.join('\n\n---\n\n') }],
      };
    }
  );

  // 2. submit_experience: 提交新题目
  server.tool(
    'submit_experience',
    '向公开知识库提交一套新的大厂面试真题。系统自动标准化职位并做纯题目索引。公开展示时 100% 匿名，传入 submitter_id 可方便日后随时查回自己上传的题目。',
    {
      company: z.string().describe('公司名称，如 Google, Meta, OpenAI, Anthropic, Stripe 等'),
      role: z.string().describe('通用岗位名称，如 Software Engineer, Machine Learning Engineer, Mobile Engineer'),
      level: z.string().optional().describe('标准职级，如 L4, L5, Senior, Staff, Intern'),
      interview_date: z.string().optional().describe('时间戳 (YYYY-MM-DD)，仅用于后台按时间窗口索引过滤，前台不展示'),
      summary: z.string().describe('题目核心概述，说明考了什么'),
      rounds: z.array(
        z.object({
          name: z.string().describe('轮次/题型，如 Coding: 动态规划 或 System Design'),
          questions: z.array(z.string()).describe('该轮详细题目描述与输入输出'),
          follow_ups: z.array(z.string()).optional().describe('面试官后续追问与扩展问题'),
        })
      ).describe('面试全套轮次与考题详情'),
      questions: z.array(z.string()).describe('提炼出的考点或题目核心点列表，供检索'),
      leetcode_refs: z.array(z.string()).optional().describe('对应的 LeetCode 题号与题目'),
      tags: z.array(z.string()).optional().describe('标签列表，如 ["coding", "dp", "system-design"]'),
      submitter_id: z.string().optional().describe('您的个人专属识别码。用于日后调取自己上传的所有题目，对外绝不展示。'),
    },
    async (args) => {
      const created = await addExperience(args);

      let msg = `✅ 题目已成功录入公开知识库！\n\n`;
      msg += `- **公司/职位**: [${created.company.toUpperCase()}] ${created.role} ${created.level ? `(${created.level})` : ''}\n`;
      msg += `- **收录题目**: ${created.questions.join('；')}\n`;
      if (args.submitter_id) {
        msg += `> 🔑 **本人检索**：您可以随时通过 \`my_submissions(submitter_id="${args.submitter_id}")\` 调出您上传的全部题目。`;
      }

      return {
        content: [{ type: 'text', text: msg }],
      };
    }
  );

  // 3. my_submissions: 检索本人上传的题目
  server.tool(
    'my_submissions',
    '根据提交时填写的 submitter_id，一键检索出由您上传的所有大厂面试真题。',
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
        const roleStr = item.level ? `${item.role} (${item.level})` : item.role;
        return `### ${idx + 1}. [${item.company.toUpperCase()}] ${roleStr}
- **题目**: ${item.questions.join('；')}`;
      });

      return {
        content: [{ type: 'text', text: `您（识别码: \`${submitter_id}\`）共上传了 ${res.total} 篇题目：\n\n` + list.join('\n\n---\n\n') }],
      };
    }
  );

  // 4. get_experience: 获取指定题目的完整所有轮次与追问细节
  server.tool(
    'get_experience',
    '根据题目 ID 获取该场面试的完整所有轮次考题描述、代码输入输出示例与面试官追问 (Follow-up) 细节。',
    {
      id: z.string().describe('题目条目 UUID'),
    },
    async ({ id }) => {
      const item = await getExperienceById(id);
      if (!item) {
        return {
          content: [{ type: 'text', text: `未找到该题目记录。` }],
        };
      }

      const roundsText = item.rounds
        .map((r, i) => {
          const qText = r.questions.map((q) => `  - ${q}`).join('\n');
          const fuText = r.follow_ups?.length
            ? `\n  **面试官深度追问 (Follow-ups)**:\n` + r.follow_ups.map((f) => `  - ${f}`).join('\n')
            : '';
          return `#### ${i + 1}. ${r.name}\n${qText}${fuText}`;
        })
        .join('\n\n');

      const roleStr = item.level ? `${item.role} (${item.level})` : item.role;
      const resultText = `## [${item.company.toUpperCase()}] ${roleStr}
${item.leetcode_refs?.length ? `**相关题库**: ${item.leetcode_refs.join(', ')}\n` : ''}
### 详细题目与各轮次考题
${roundsText}`;

      return {
        content: [{ type: 'text', text: resultText }],
      };
    }
  );

  // 5. list_companies: 列出所有收录公司及题目统计
  server.tool(
    'list_companies',
    '列出知识库目前收录的所有公司名称及对应的题目套数。',
    {},
    async () => {
      const stats = await getCompanyStats();
      const list = stats.map((s) => `- **${s.company.toUpperCase()}**: ${s.count} 套`).join('\n');
      return {
        content: [{ type: 'text', text: `题库收录公司概览（共 ${stats.length} 家公司）：\n\n${list}` }],
      };
    }
  );

  return server;
}
