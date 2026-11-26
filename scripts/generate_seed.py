import hashlib
import json
import os

seeds = [
    {
        "id": "c1f10001-0000-4000-8000-000000000001",
        "company": "google",
        "role": "Software Engineer",
        "level": "L3",
        "interview_date": None,
        "title": "Google | Software Engineer (L3)",
        "summary": "员工排班区间合并、广告调度状态机设计、魔幻子串字符集匹配。",
        "rounds": [
            {
                "name": "Coding: 排班时间表区间合并",
                "questions": [
                    "给出一个人员名单和各自的排班时间表，要求返回最终合并后的排班表，显示每个互斥时间切片（开始时间，结束时间）以及该时间段内在班的所有人员名单。",
                    "输入示例：roster = [['Mary', 10, 40], ['John', 30, 50], ['Peter', 50, 80], ['Crystal', 100, 150], ['Jane', 120, 180]]",
                    "输出示例：[[10, 30, ['Mary']], [30, 40, ['Mary', 'John']], [40, 50, ['John']], [50, 80, ['Peter']], [80, 100, []], [100, 120, ['Crystal']], [120, 150, ['Crystal', 'Jane']], [150, 180, ['Jane']]]"
                ],
                "follow_ups": [
                    "优化扫描线（Line Sweep）或差分事件点的时间复杂度。",
                    "无人在班的空档期区间的边界处理。"
                ]
            },
            {
                "name": "System / Class Design: 广告服务类 (AdService)",
                "questions": [
                    "设计广告服务类 AdService，实现 InsertAd(content: str, score: int) 和 GetAd() -> str。",
                    "GetAd 约束：1. 必须返回当前分数最高广告；2. 任何广告不能被连续重复取出；3. 取出后有效分数自动减 1。"
                ],
                "follow_ups": [
                    "使用大根堆 + 上次取出暂存指针在 O(log N) 内完成 GetAd。",
                    "所有广告分数递减至 0 或只剩单个广告时的边界处理。"
                ]
            },
            {
                "name": "Coding: 魔幻字符串对计数",
                "questions": [
                    "给定全由小写字母构成的字符串 s。若两个非空子串 s1 和 s2 包含的不同字符集合完全相同，则构成魔幻字符串对。",
                    "求满足索引限制 i <= j < k 且 s[i: j+1] 与 s[j+1: k+1] 构成魔幻对的三元组 (i, j, k) 总数。"
                ],
                "follow_ups": [
                    "使用 26 位 bitmask 状态压缩优化前缀与后缀哈希计数。"
                ]
            }
        ],
        "questions": [
            "员工排班区间离散切片合并 (Line Sweep / Interval Split)",
            "AdService 广告服务：大顶堆调度 + 防连续重复 + 分数动态衰减",
            "魔幻字符串对匹配计数：双子串字符集相同 (Bitmask 状态压缩)"
        ],
        "leetcode_refs": ["56 Merge Intervals (变体)", "767 Reorganize String (变体)"],
        "tags": ["coding", "line-sweep", "heap", "bitmask", "string", "intervals"],
        "content_hash": hashlib.sha256("google_l3_swe_roster_adservice_magical".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000002",
        "company": "google",
        "role": "Software Engineer",
        "level": "L5",
        "interview_date": None,
        "title": "Google | Software Engineer (L5)",
        "summary": "字典模板变量替换与循环引用检测、BigQuery 日志流每日最慢查询分析系统设计。",
        "rounds": [
            {
                "name": "Coding: 字典占位符字符串替换 (String Substitution)",
                "questions": [
                    "给定字典（如 {'A': 'abc', 'B': 'def'}），以及输入文本（如 '%A%_%B%'），将文本中所有以 % 包裹的 key 替换为字典中的对应 value。"
                ],
                "follow_ups": [
                    "若字典值中包含嵌套定义（例如 A 映射为 %B%），如何检测并防止循环引用 (Cycle Detection)？",
                    "单次线性扫描流式解析优化。"
                ]
            },
            {
                "name": "System Design: BigQuery 每日最慢查询检测分析系统",
                "questions": [
                    "设计一个每天从海量 BigQuery 查询日志中，找出当天最慢 Query 的系统。以固定天（Fixed Daily Window）而非滑动窗口为时间切片。"
                ],
                "follow_ups": [
                    "日志摄入管道吞吐估算、Top-K / Heavy Hitters 分批聚合策略。",
                    "冷热数据分层与跨分区容灾机制。"
                ]
            }
        ],
        "questions": [
            "字典模板变量替换与有向图环检测 (String Substitution & Cycle Detection)",
            "海量日志流每日 Top-1 最慢查询分析系统设计 (Top-K / Heavy Hitters)"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "string", "system-design", "big-data", "top-k"],
        "content_hash": hashlib.sha256("google_l5_onsite_string_sub_bigquery".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000003",
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "interview_date": None,
        "title": "Google | Software Engineer (L4)",
        "summary": "音符连续手位分组与指法分配（区间极差 <= 4 贪心扫描），多源 BFS 最短路径与节点容错扩展。",
        "rounds": [
            {
                "name": "Coding: 音符手位分组与指法分配",
                "questions": [
                    "给定一组连续音符序列，要求将其分成若干组，使得每组最大音符与最小音符的差不超过 4（模拟单手 5 指跨度）。每次换手位移动次数 moves 加 1。同时按照音符与组内最小值的差分配手指编号（0 代表拇指，4 代表小指）。",
                    "输入：[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]",
                    "输出：moves = 1, 指法列表 = [4, 3, 2, 1, 0, 4, 3, 2, 1, 0]"
                ],
                "follow_ups": [
                    "维护区间 (max - min) 与仅判断相邻差的区别陷阱。",
                    "贪心扩展最优性证明：组内贪心尽量多吃为什么换手总次数最少？",
                    "多源 BFS 图上服务器故障传播最短路径追问。"
                ]
            }
        ],
        "questions": [
            "连续音符手位极差贪心扫描与指法分配 (Greedy Interval Max-Min <= 4)",
            "图上故障服务器多源 BFS 最短路径分析"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "greedy", "interval", "sliding-window", "bfs"],
        "content_hash": hashlib.sha256("google_coding_notes_greedy_bfs".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000004",
        "company": "google",
        "role": "Machine Learning Engineer",
        "level": "L5",
        "interview_date": None,
        "title": "Google | Machine Learning Engineer (L5)",
        "summary": "高通量工业图像流分子级别视觉识别清洗与模型在线推理流水线设计。",
        "rounds": [
            {
                "name": "System Architecture: 工业级高通量图像识别流水线",
                "questions": [
                    "设计近实时、高吞吐的工业级图像检测与流处理清洗系统：实现废品分类与分子级图像识别。",
                    "高并发图像特征向量检索与模型在线推理链路的弹性伸缩与批处理优化。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "工业级高通量图像特征提取与近实时在线模型推理架构"
        ],
        "leetcode_refs": [],
        "tags": ["ml-engineering", "data-pipeline", "system-design", "cv"],
        "content_hash": hashlib.sha256("google_x_moonshot_ml_data_engineer".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000005",
        "company": "google",
        "role": "Software Engineer",
        "level": "Intern",
        "interview_date": None,
        "title": "Google | Software Engineer (Intern)",
        "summary": "考试成绩区间分档统计、状态机指令流处理。",
        "rounds": [
            {
                "name": "Coding: 成绩区间分桶聚合",
                "questions": [
                    "给定 N 名学生的考试成绩数组 results，按规则分类：Failed (<50%)，Passed with Honors (>80%)，其余为 Passed without Honors (50%~80%)。",
                    "返回长度为 3 的数组：[不及格人数, 普通通过人数, 优秀通过人数]。",
                    "示例：results = [50, 80, 81, 99, 30, 77, 67] -> 返回 [1, 4, 2]"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "数组线性分档统计 (Array Categorization & Counting)"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "array", "intern"],
        "content_hash": hashlib.sha256("google_2027_intern_oa_exam_scores".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000006",
        "company": "google",
        "role": "Software Engineer",
        "level": "Senior",
        "interview_date": "2026-11-05",
        "title": "Google | Software Engineer (Senior)",
        "summary": "售后退换货自动智能体流程与人机协同审批设计、区间差分数组与前缀和。",
        "rounds": [
            {
                "name": "System Design: 智能体工作流设计 (Agentic Flow & Human-in-the-Loop)",
                "questions": [
                    "设计支持电商售后自动退货发起、实时库存核验、退款触发与跟进的 Agentic Flow。",
                    "设计 Human-in-the-Loop (HITL) 机制：当退款金额异常或库存不符时，工作流如何安全挂起、等待人工审批并在通过后自动恢复执行？"
                ],
                "follow_ups": [
                    "工作流状态机持久化（Durable Execution）与幂等保证。",
                    "Tool Calling 工具调用异常时的原子回滚机制。"
                ]
            },
            {
                "name": "Coding: 差分数组与前缀和区间累计",
                "questions": [
                    "给定区间变更序列与预订变动请求，使用差分数组（Difference Array）结合前缀和（Prefix Sum）高效求解各区间的累计载荷变化。"
                ],
                "follow_ups": [
                    "将时间复杂度由暴力 O(N*K) 降低至 O(N + K)。"
                ]
            }
        ],
        "questions": [
            "电商售后智能体工作流设计与人机协同 (HITL) 挂起恢复机制",
            "差分数组与前缀和区间累计 (LeetCode 1109 Corporate Flight Bookings)"
        ],
        "leetcode_refs": ["1109 Corporate Flight Bookings"],
        "tags": ["agentic-flow", "hitl", "system-design", "prefix-sum", "difference-array", "coding"],
        "content_hash": hashlib.sha256("google_senior_fde_agentic_flow_prefix_sum".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000007",
        "company": "google",
        "role": "Software Engineer",
        "level": "Intern",
        "interview_date": "2026-11-11",
        "title": "Google | Software Engineer (Intern)",
        "summary": "保持相对顺序的双整数序列去重拓扑合并、序列唯一性判定与字典序最小化构造。",
        "rounds": [
            {
                "name": "Coding: 保持相对顺序的双序列去重合并",
                "questions": [
                    "给定两个整数序列（例如: seq1 = [1, 2, 15, 8], seq2 = [2, 4, 7, 8]），判断能否将它们合并成一个不包含重复数字的单一序列，同时保持每个原始序列中数字的先后相对顺序不变。"
                ],
                "follow_ups": [
                    "合并结果在什么条件下是唯一的？在循环中修改哪单行代码即可完成唯一性判定？",
                    "如果存在多个合法合并结果，如何构造字典序最小（Lexicographically Minimal）的序列并修改实现？",
                    "走查边界示例 [[1, 2], [1, 2]] 的执行流程。"
                ]
            }
        ],
        "questions": [
            "保持相对顺序的双序列去重拓扑合并 (Topological Sort / Greedy Merge)",
            "合并序列唯一性判定与字典序最小化构造"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "topological-sort", "greedy", "intern"],
        "content_hash": hashlib.sha256("google_phd_sde_intern_sequence_merge".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000008",
        "company": "meta",
        "role": "Software Engineer",
        "level": "Staff",
        "interview_date": "2026-11-10",
        "title": "Meta | Software Engineer (Staff)",
        "summary": "厨房多菜品跨工位作业调度优化、字母表限制下最大化唯一字符单词子集选取。",
        "rounds": [
            {
                "name": "Coding: 厨房工位流水线作业调度优化 (Job Shop Scheduling)",
                "questions": [
                    "多个菜品需要经过固定的工位步骤制作，每个步骤可分配给 3 名不同处理速度的厨师。目标是找出全局完成时间最短的调度排程方案。",
                    "需要统筹工位依赖、步骤顺序与厨师能力，避免闲置等待。"
                ],
                "follow_ups": [
                    "流水线调度状态机建模与剪枝策略。"
                ]
            },
            {
                "name": "Coding: 字母表配额约束下的单词子集选取",
                "questions": [
                    "给定单词列表和一个限定字母表，要求选取单词的一个子集，在满足字符配额约束下，最大化选出单词所覆盖的唯一字符数量。"
                ],
                "follow_ups": [
                    "集合覆盖 (Set Cover) 回溯分支限界剪枝优化。"
                ]
            }
        ],
        "questions": [
            "多工序流水线作业排程优化 (Job Shop Scheduling)",
            "字符约束下最大化唯一字符单词子集选取 (Set Cover / Branch & Bound)"
        ],
        "leetcode_refs": [],
        "tags": ["scheduling", "backtracking", "greedy", "set-cover"],
        "content_hash": hashlib.sha256("meta_e6_kitchen_orders_unique_chars".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000009",
        "company": "google",
        "role": "Software Engineer",
        "level": "Intern",
        "interview_date": "2026-11-10",
        "title": "Google | Software Engineer (Intern)",
        "summary": "二叉树整棵左右子树跨节点和与乘积关系统计、后序遍历自底向上状态维护。",
        "rounds": [
            {
                "name": "Coding: 二叉树整棵左右子树跨节点统计",
                "questions": [
                    "给定一棵二叉树，统计满足条件的节点数量：分别从该节点的左子树和右子树中各取一个节点值，比较它们的和、乘积与当前节点值的大小。",
                    "比较范围是左右【整棵子树】的任意节点组合，而非仅限直接左右孩子。"
                ],
                "follow_ups": [
                    "后序遍历（Post-order Traversal）自底向上维护子树最值与集合，避免重复扫描达到 O(N)。",
                    "节点值包含负数时，乘积极值由负负得正产生的最值维护策略。"
                ]
            }
        ],
        "questions": [
            "二叉树全子树跨节点和与积关系判断：后序遍历自底向上 O(N) 极值维护"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "tree", "post-order", "recursion", "intern"],
        "content_hash": hashlib.sha256("google_swe_intern_vo_binary_tree_subtrees".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000010",
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "interview_date": None,
        "title": "Google | Software Engineer (L4)",
        "summary": "生产系统低延迟架构优化方案深度复盘、系统 Trade-off 论证与工程推动。",
        "rounds": [
            {
                "name": "System Architecture: 生产环境低延迟架构设计复盘",
                "questions": [
                    "深度复盘在生产环境大幅降低系统 Latency 的实际架构方案：",
                    "1. 延迟瓶颈如何定位与度量？",
                    "2. 最终架构与备选方案间的权衡取舍（一致性、吞吐量、复杂度）？",
                    "3. 方案落地过程中遇到的主要技术阻力与量化结果验证？"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "生产系统低延迟 (Latency Reduction) 架构方案深度复盘与 Trade-off 论证"
        ],
        "leetcode_refs": [],
        "tags": ["latency", "system-design", "architecture"],
        "content_hash": hashlib.sha256("google_l4_solution_design_latency".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000011",
        "company": "anthropic",
        "role": "Software Engineer",
        "level": "Senior",
        "interview_date": "2026-11-07",
        "title": "Anthropic | Software Engineer",
        "summary": "结对编程：严格遵循 TDD (Red-Green-Refactor) 从零实现自定义 Set 数据结构（禁用标准库）。",
        "rounds": [
            {
                "name": "Collaborative Pairing: TDD 手写 Set 数据结构",
                "questions": [
                    "结对编程共享 IDE：口述思路与测试用例，严格遵循 TDD (Red -> Green -> Refactor) 循环。",
                    "禁止使用标准库内置 Set，从零实现包含 isEmpty(), add(), contains(), remove(), size() 的自定义集合。"
                ],
                "follow_ups": [
                    "哈希冲突处理（拉链法 vs 开放寻址法）与负载因子扩容时机。",
                    "泛型支持与 Null 值语义支持。"
                ]
            }
        ],
        "questions": [
            "TDD 驱动从零手写 Set 数据结构 (Custom Set without standard library)"
        ],
        "leetcode_refs": ["705 Design HashSet"],
        "tags": ["tdd", "pairing", "data-structures", "hashset"],
        "content_hash": hashlib.sha256("anthropic_mts_tdd_custom_set".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000012",
        "company": "nvidia",
        "role": "Software Engineer",
        "level": "Senior",
        "interview_date": "2026-11-04",
        "title": "Nvidia | Software Engineer (Senior)",
        "summary": "分布式任务调度器 (Job Scheduler) 核心机制设计、Exactly-Once 执行、分布式租约与指标聚合系统。",
        "rounds": [
            {
                "name": "System Design: 分布式任务调度器 (Distributed Job Scheduler)",
                "questions": [
                    "设计高可靠分布式任务调度器：",
                    "1. 如何保证定时任务在分布式节点中【严格只执行一次】（Exactly-Once Execution）？",
                    "2. 如何确保同一任务不被多个 Worker 并发抢占（分布式锁、租约机制 Lease 与心跳失效保护）？",
                    "3. 节点宕机故障转移、指数退避重试 (Exponential Backoff with Jitter) 与死信队列？",
                    "4. 分布式指标收集与实时聚合架构 (Metrics Logging & Aggregation)。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "分布式任务调度器 (Job Scheduler)：Exactly-Once 执行与分布式租约抢占保护",
            "分布式高并发指标收集与聚合架构 (Metrics Logging & Aggregation)"
        ],
        "leetcode_refs": [],
        "tags": ["system-design", "job-scheduler", "distributed-systems", "lease"],
        "content_hash": hashlib.sha256("nvidia_senior_sde_job_scheduler_metrics".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000013",
        "company": "openai",
        "role": "Mobile Engineer",
        "level": "Senior",
        "interview_date": "2026-11-03",
        "title": "OpenAI | Mobile Engineer (Senior)",
        "summary": "移动端限额保护功能设计：429 API 协议契约、多语言支持、UI 竞态处理与状态机。",
        "rounds": [
            {
                "name": "Mobile System Design: 客户端使用限额控制 (Usage Limit)",
                "questions": [
                    "设计客户端使用限额控制系统：",
                    "1. API 契约：用户达到限额时返回 429 状态码、Retry-After 倒计时、升级链接；客户端如何支持国际化多语言？",
                    "2. UI 提示与竞态：连续快速点击发送时，提示队列如何避免闪烁与状态丢弃？",
                    "3. 响应式 UI 状态流管理与本地缓存交互。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "移动端限额控制系统：429 API 契约、状态流管理与提示队列竞态处理"
        ],
        "leetcode_refs": [],
        "tags": ["mobile-system-design", "rate-limit", "state-machine"],
        "content_hash": hashlib.sha256("openai_android_chatgpt_usage_limit".encode()).hexdigest(),
        "status": "approved"
    }
]

output_path = "/Users/yong/Workplace/interview-bbs/src/data/seed-experiences.json"
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(seeds, f, ensure_ascii=False, indent=2)

print(f"Generated {len(seeds)} standardized seeds at {output_path}")
