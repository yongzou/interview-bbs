/**
 * 二次处理解析器：将原始输入文本中的非规范表述、社区黑话或冗余信息剥离，
 * 提炼出标准化的通用职位、职级、时间戳，并保留纯粹的题目本身。
 */

export interface NormalizedMetadata {
  company: string;
  role: string;
  level: string | null;
  interview_date: string | null;
  clean_title: string;
}

export function normalizeJobTitleAndLevel(rawCompany: string, rawRole?: string, rawTitle?: string): { role: string; level: string | null; clean_title: string } {
  const combined = `${rawRole || ''} ${rawTitle || ''}`.toLowerCase();

  // 1. 职级标准化 (General Level)
  let level: string | null = null;
  if (/intern|实习|27\s*intern|summer/i.test(combined)) {
    level = 'Intern';
  } else if (/e6|staff|principal|l6/i.test(combined)) {
    level = 'Staff';
  } else if (/senior|资深|l5|e5/i.test(combined)) {
    level = 'Senior';
  } else if (/l4/i.test(combined)) {
    level = 'L4';
  } else if (/l3|new grad|应届/i.test(combined)) {
    level = 'L3';
  }

  // 2. 职位通用化 (General Role: 拒绝繁杂社区称谓)
  let role = 'Software Engineer';
  if (/machine learning|ml|算法|data engineer/i.test(combined)) {
    role = 'Machine Learning Engineer';
  } else if (/android|ios|mobile|移动端/i.test(combined)) {
    role = 'Mobile Engineer';
  } else if (/fde|forward deployed|solutions/i.test(combined)) {
    role = 'Solutions Engineer';
  } else if (/frontend|前端/i.test(combined)) {
    role = 'Frontend Engineer';
  } else if (/qa|sdet|测试/i.test(combined)) {
    role = 'QA Engineer';
  }

  const compUpper = rawCompany.trim().toUpperCase();
  const clean_title = level ? `${compUpper} | ${role} (${level})` : `${compUpper} | ${role}`;

  return { role, level, clean_title };
}
