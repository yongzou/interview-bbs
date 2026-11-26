import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { searchExperiences, getExperienceById, getCompanyStats, addExperience } from './db';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'interview-bbs',
    version: '1.0.0',
  });

  // 1. search_experiences: 权威题库格式检索 (纯题目 + 题设要点 1 2 3，无任何面试官/追问等叙述性词汇)
  server.tool(
    'search_experiences',
    '搜索各大厂真题题库。支持按公司、通用岗位（如 Software Engineer / SWE / 码农）、考点或时间区间过滤。直接返回纯题目本身及要点要求 1、2、3，零叙述杂质。',
    {
      company: z.string().optional().describe('目标公司名，如 google, meta, openai, anthropic, nvidia'),
      role: z.string().optional().describe('通用岗位类型，如 Software Engineer, SWE, 码农, Machine Learning Engineer, Mobile Engineer'),
      since: z.string().optional().describe('查询起始时间 (YYYY-MM-DD)，内部用于时间切片计算，如过去3个月'),
      until: z.string().optional().describe('查询截止时间 (YYYY-MM-DD)'),
      topic: z.string().optional().describe('考点关键词，如 line sweep, greedy, bfs, system design, tdd, tree, dp'),
      submitter_id: z.string().optional().describe('可选。输入提交时填写的识别码，可查看自己上传的所有题目'),
      limit: z.number().optional().default(10).describe('最多返回的题目套数，默认 10'),
    },
    async (args) => {
      const { company, role, since, until, topic, submitter_id, limit = 10 } = args;
      const res = await searchExperiences({ company, role, since, until, topic, submitter_id, limit });

      if (res.items.length === 0) {
        let msg = '未检索到符合条件的题目。';
        if (submitter_id) {
          msg = `未找到与识别码 "${submitter_id}" 相关的题目。`;
        } else if (company) {
          msg += ` 题库中暂无 ${company.toUpperCase()} 在该条件下的面试题目。`;
        }
        return {
          content: [{ type: 'text', text: msg }],
        };
      }

      // 彻底转为纯粹的真题题库结构：
      // [公司] 职位
      // - 题目 1: 题名
      //   1. 题目描述与输入输出
      //   2. 进一步要求/边界条件
      //   3. 规模放大与算法优化要求
      const formatted = res.items.map((item, idx) => {
        const roleStr = item.level ? `${item.role} (${item.level})` : item.role;

        const problemsContent = item.rounds
          .map((r, rIdx) => {
            const allItems = [...r.questions, ...(r.follow_ups || [])];
            const numberedItems = allItems.map((q, qIdx) => `  ${qIdx + 1}. ${q}`).join('\n');
            const cleanName = r.name.replace(/^(Round \d+:?\s*|Coding:?\s*|System Design:?\s*)/i, '');
            return `- **题目 ${rIdx + 1}：${cleanName}**\n${numberedItems}`;
          })
          .join('\n\n');

        return `### ${idx + 1}. [${item.company.toUpperCase()}] ${roleStr}\n${problemsContent}`;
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
    '向公开知识库录入一套新的大厂真题。公开展示时 100% 纯净匿名，传入 submitter_id 方便日后查回自己上传的题目。',
    {
      company: z.string().describe('公司名称，如 Google, Meta, OpenAI, Anthropic, Stripe 等'),
      role: z.string().describe('通用岗位名称，如 Software Engineer, Machine Learning Engineer, Mobile Engineer'),
      level: z.string().optional().describe('标准职级，如 L4, L5, Senior, Staff, Intern'),
      interview_date: z.string().optional().describe('时间戳 (YYYY-MM-DD)，仅用于后台按时间窗口索引过滤，前台不展示'),
      summary: z.string().describe('题目核心概述，说明考了什么'),
      rounds: z.array(
        z.object({
          name: z.string().describe('题目名称，如 双序列去重合并 或 广告服务类设计'),
          questions: z.array(z.string()).describe('该题的具体要求清单（要点 1, 要点 2, 要点 3...）'),
        })
      ).describe('考题清单'),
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
        msg += `\n> 🔑 **本人检索**：您可以随时通过 \`my_submissions(submitter_id="${args.submitter_id}")\` 调出您上传的全部题目。`;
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

  // 4. get_experience: 获取指定题目的完整描述
  server.tool(
    'get_experience',
    '根据题目 ID 获取该场面试的完整题目描述与全部考点要点 1、2、3。',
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

      const roleStr = item.level ? `${item.role} (${item.level})` : item.role;
      const roundsText = item.rounds
        .map((r, i) => {
          const allItems = [...r.questions, ...(r.follow_ups || [])];
          const cleanName = r.name.replace(/^(Round \d+:?\s*|Coding:?\s*|System Design:?\s*)/i, '');
          const qText = allItems.map((q, idx) => `  ${idx + 1}. ${q}`).join('\n');
          return `#### 题目 ${i + 1}：${cleanName}\n${qText}`;
        })
        .join('\n\n');

      const resultText = `## [${item.company.toUpperCase()}] ${roleStr}
${item.leetcode_refs?.length ? `**相关题库**: ${item.leetcode_refs.join(', ')}\n` : ''}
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
