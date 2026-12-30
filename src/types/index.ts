export type QuestionCategory = 'Coding' | 'System Design' | 'ML Architecture' | 'Mobile System Design' | 'Behavioral';

export interface QuestionSection {
  heading: string;
  body: string;
}

export interface QuestionItem {
  id: string;
  company: string;
  role: string;
  level?: string | null;
  category: QuestionCategory;
  title: string;
  requirements: string[]; // 题设与递进要求 1, 2, 3...
  sections?: QuestionSection[] | null;
  leetcode_ref?: string | null;
  tags: string[];
  content_hash: string;
  status: 'approved' | 'pending' | 'rejected';
  source?: string | null;
  freq?: number | null;
  interview_date?: string | null; // 内部时间戳，仅用于时间切片过滤，对外不展示
  submitter_id?: string | null; // 提交者识别码，仅用于本人检索
  created_at?: string;
}

// 兼容别名
export type Experience = QuestionItem;

export interface SearchQuestionsQuery {
  company?: string;
  role?: string;
  category?: string; // 'Coding' | 'System Design' 等
  since?: string; // ISO date
  until?: string; // ISO date
  topic?: string;
  submitter_id?: string;
  limit?: number;
  cursor?: string;
}

export interface SearchQuestionsResult {
  items: QuestionItem[];
  total: number;
  excluded_no_date: number;
  next_cursor?: string | null;
}

export type SearchExperiencesResult = SearchQuestionsResult;
export type SearchExperiencesQuery = SearchQuestionsQuery;

export interface SubmitQuestionInput {
  company: string;
  role: string;
  level?: string;
  category: QuestionCategory;
  title: string;
  requirements: string[]; // 题目描述与要求 1, 2, 3...
  leetcode_ref?: string;
  tags?: string[];
  interview_date?: string;
  submitter_id?: string;
}

export type SubmitExperienceInput = SubmitQuestionInput;
