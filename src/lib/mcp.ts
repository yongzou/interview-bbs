import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { searchExperiences, getExperienceById, getCompanyStats, addExperience } from './db';
import { QuestionCategory } from '@/types';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'interview-bbs',
    version: '1.0.0',
  });

  // 1. search_experiences: 纯原子真题检索 (每道题独立成篇，System Design 与 Coding 彻底拆开)
  server.tool(
    'search_experiences',
    '搜索大厂真题题库。每道题目均为独立单篇（Coding 与 System Design 彻底拆分，绝无拼凑感）。支持按公司、通用岗位、分类、考点或时间切片过滤，直接展示纯题目与要求 1、2、3。',
    {
      company: z.string().optional().describe('目标公司名，如 google, meta, openai, anthropic, nvidia'),
      role: z.string().optional().describe('通用岗位类型，如 Software Engineer, SWE, 码农, Machine Learning Engineer, Mobile Engineer'),
      category: z.string().optional().describe('题目类别过滤：Coding, System Design, ML Architecture, Mobile System Design, Behavioral'),
      source: z.string().optional().describe('数据源过滤：1point3acres (一手变体), leetcode (高频母题), glassdoor (真实BQ与架构)'),
      since: z.string().optional().describe('查询起始时间 (YYYY-MM-DD)，内部用于时间切片计算，如过去3个月'),
      until: z.string().optional().describe('查询截止时间 (YYYY-MM-DD)'),
      topic: z.string().optional().describe('考点关键词，如 line sweep, greedy, bfs, system design, tdd, tree, dp, idempotency'),
      submitter_id: z.string().optional().describe('可选。输入提交时填写的识别码，可查看自己上传的所有独立题目'),
      limit: z.number().optional().default(10).describe('最多返回的题目数量，默认 10'),
    },
    async (args) => {
      const { company, role, category, since, until, topic, submitter_id, limit = 10 } = args;
      const res = await searchExperiences({ company, role, category, since, until, topic, submitter_id, limit });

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

      // 彻底拆开：每道题独立展示，纯题目与要点要求 1、2、3
      const formatted = res.items.map((item, idx) => {
        const roleStr = item.level ? `${item.role} (${item.level})` : item.role;
        const lcStr = item.leetcode_ref ? ` (${item.leetcode_ref})` : '';
        const requirementsText = item.requirements
          .map((req, rIdx) => `  ${rIdx + 1}. ${req}`)
          .join('\n');

        return `### ${idx + 1}. [${item.company.toUpperCase()}] ${roleStr} | ${item.title}
- **类型**: ${item.category}${lcStr}
${requirementsText}`;
      });

      let header = submitter_id
        ? `【本人提交】共检索到您上传的 ${res.total} 道独立题目：\n\n`
        : `共检索到 ${res.total} 道独立真题：\n\n`;

      return {
        content: [{ type: 'text', text: header + formatted.join('\n\n---\n\n') }],
      };
    }
  );

  // 2. submit_experience: 录入独立单道题目
  server.tool(
    'submit_experience',
    '向公开知识库录入一道独立大厂真题。Coding 与 System Design 请分别独立提交。公开展示时 100% 纯净匿名，传入 submitter_id 方便日后查回自己上传的题目。',
    {
      company: z.string().describe('公司名称，如 Google, Meta, OpenAI, Anthropic, Stripe 等'),
      role: z.string().describe('通用岗位名称，如 Software Engineer, Machine Learning Engineer, Mobile Engineer'),
      level: z.string().optional().describe('标准职级，如 L4, L5, Senior, Staff, Intern'),
      category: z.enum(['Coding', 'System Design', 'ML Architecture', 'Mobile System Design']).describe('题目类别'),
      title: z.string().describe('独立题目名称，如 电商售后智能体工作流设计 或 区间差分数组累计'),
      requirements: z.array(z.string()).describe('题设与要求要点列表（第 1 点、第 2 点、第 3 点...）'),
      leetcode_ref: z.string().optional().describe('对应的相关公开题库参考，如 LeetCode 1109 变体'),
      tags: z.array(z.string()).optional().describe('考点标签列表，如 ["prefix-sum", "difference-array"]'),
      interview_date: z.string().optional().describe('时间戳 (YYYY-MM-DD)，仅用于后台按时间窗口索引过滤，前台不展示'),
      submitter_id: z.string().optional().describe('您的个人专属识别码。用于日后调取自己上传的所有题目，对外绝不展示。'),
    },
    async (args) => {
      const created = await addExperience(args);

      let msg = `✅ 独立题目已成功录入公开知识库！\n\n`;
      msg += `- **题目**: [${created.company.toUpperCase()}] ${created.title} (${created.category})\n`;
      msg += `- **职位**: ${created.role} ${created.level ? `(${created.level})` : ''}\n`;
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
    '根据提交时填写的 submitter_id，一键检索出由您上传的所有独立真题。',
    {
      submitter_id: z.string().describe('您在提交时填写的专属标识符/识别码'),
    },
    async ({ submitter_id }) => {
      const res = await searchExperiences({ submitter_id });
      if (res.items.length === 0) {
        return {
          content: [{ type: 'text', text: `未找到与识别码 "${submitter_id}" 相关的上传题目。` }],
        };
      }

      const list = res.items.map((item, idx) => {
        const roleStr = item.level ? `${item.role} (${item.level})` : item.role;
        return `### ${idx + 1}. [${item.company.toUpperCase()}] ${roleStr} | ${item.title} (${item.category})
- **考点要点**: ${item.requirements[0] || ''}`;
      });

      return {
        content: [{ type: 'text', text: `您（识别码: \`${submitter_id}\`）共上传了 ${res.total} 道独立题目：\n\n` + list.join('\n\n---\n\n') }],
      };
    }
  );

  // 4. get_experience: 获取指定题目的完整描述
  server.tool(
    'get_experience',
    '根据题目 ID 获取该题目的完整要求与考点要点 1、2、3。',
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
      const lcStr = item.leetcode_ref ? `\n- **相关参考**: ${item.leetcode_ref}` : '';
      const reqText = item.requirements.map((r, i) => `${i + 1}. ${r}`).join('\n');

      const resultText = `## [${item.company.toUpperCase()}] ${roleStr} | ${item.title}
- **类型**: ${item.category}${lcStr}

### 题目要求与考点要点
${reqText}`;

      return {
        content: [{ type: 'text', text: resultText }],
      };
    }
  );

  // 5. list_companies: 列出所有收录公司及题目统计
  server.tool(
    'list_companies',
    '列出知识库目前收录的所有公司名称及对应的独立题目数量。',
    {},
    async () => {
      const stats = await getCompanyStats();
      const list = stats.map((s) => `- **${s.company.toUpperCase()}**: ${s.count} 道题目`).join('\n');
      return {
        content: [{ type: 'text', text: `题库收录公司概览（共 ${stats.length} 家公司）：\n\n${list}` }],
      };
    }
  );

  // 6. get_mock_interview: 生成大厂全真 1:1 模拟面试套卷 (Coding + System Design + Behavioral)
  server.tool(
    'get_mock_interview',
    '为指定目标大厂（如 google, meta, amazon, apple, nvidia, openai）一键生成全真 1:1 模拟面试套题（包含真实 Coding 真题 + System Design 架构题 + Behavioral/LP 行为面试题）。',
    {
      company: z.string().describe('目标大厂名称，如 google, meta, amazon, apple, nvidia, openai'),
      role: z.string().optional().describe('岗位类型，默认为 Software Engineer'),
    },
    async ({ company, role }) => {
      const res = await searchExperiences({ company, role, limit: 100 });
      if (res.items.length === 0) {
        return {
          content: [{ type: 'text', text: `暂无 ${company.toUpperCase()} 的模拟面试题目。` }],
        };
      }

      const codings = res.items.filter((q) => q.category === 'Coding');
      const systemDesigns = res.items.filter((q) => q.category === 'System Design' || q.category === 'ML Architecture');
      const behaviorals = res.items.filter((q) => q.category === 'Behavioral');

      const pickedCoding = codings[Math.floor(Math.random() * codings.length)] || codings[0];
      const pickedDesign = systemDesigns[Math.floor(Math.random() * systemDesigns.length)] || systemDesigns[0];
      const pickedBQ = behaviorals[Math.floor(Math.random() * behaviorals.length)] || behaviorals[0];

      let output = `# 🎯 [${company.toUpperCase()}] 全真 1:1 模拟面试全套套题\n\n`;

      if (pickedCoding) {
        const lcRef = pickedCoding.leetcode_ref ? ` (${pickedCoding.leetcode_ref})` : '';
        output += `## 💻 第 1 轮：Algorithm & Coding (45分钟)\n`;
        output += `**考题**: ${pickedCoding.title}${lcRef}\n`;
        output += `**题设与边界要求**:\n` + pickedCoding.requirements.map((r, i) => `  ${i + 1}. ${r}`).join('\n') + `\n\n---\n\n`;
      }

      if (pickedDesign) {
        output += `## 🏗️ 第 2 轮：System Design & Architecture (45分钟)\n`;
        output += `**系统设计考题**: ${pickedDesign.title}\n`;
        output += `**系统目标与规模要求**:\n` + pickedDesign.requirements.map((r, i) => `  ${i + 1}. ${r}`).join('\n') + `\n\n---\n\n`;
      }

      if (pickedBQ) {
        output += `## 🤝 第 3 轮：Culture Fit & Behavioral (30分钟)\n`;
        output += `**行为核心考点**: ${pickedBQ.title}\n`;
        output += `**面试官考察提问**:\n` + pickedBQ.requirements.map((r, i) => `  ${i + 1}. ${r}`).join('\n') + `\n\n---\n\n`;
      }

      output += `> 💡 **AI 模拟面试官指令**：请切换为 ${company.toUpperCase()} 资深面试官角色，引导候选人逐轮作答、评估复杂度、并在每轮结束后进行深度追问。`;

      return {
        content: [{ type: 'text', text: output }],
      };
    }
  );

  return server;
}
