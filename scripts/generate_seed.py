import hashlib
import json

seeds = [
    {
        "id": "c1f10001-0000-4000-8000-000000000001",
        "company": "google",
        "role": "Software Engineer",
        "level": "L3",
        "interview_date": None,
        "title": "GOOGLE | Software Engineer (L3)",
        "summary": "员工排班区间合并、广告调度状态机设计、魔幻子串字符集匹配。",
        "rounds": [
            {
                "name": "排班时间表区间合并",
                "questions": [
                    "给出一个人员名单和各自的排班时间表，要求返回最终合并后的排班表，显示每个互斥时间切片（开始时间，结束时间）以及该时间段内在班的所有人员名单。",
                    "输入示例：roster = [['Mary', 10, 40], ['John', 30, 50], ['Peter', 50, 80], ['Crystal', 100, 150], ['Jane', 120, 180]]；输出示例：[[10, 30, ['Mary']], [30, 40, ['Mary', 'John']], [40, 50, ['John']], [50, 80, ['Peter']], [80, 100, []], [100, 120, ['Crystal']], [120, 150, ['Crystal', 'Jane']], [150, 180, ['Jane']]]。",
                    "优化扫描线（Line Sweep）或差分事件点的时间复杂度。",
                    "正确处理无人在班的空档期区间的边界。"
                ]
            },
            {
                "name": "广告服务类 (AdService) 设计",
                "questions": [
                    "设计广告服务类 AdService，实现 InsertAd(content: str, score: int) 和 GetAd() -> str 两个接口。",
                    "GetAd 约束：1. 必须返回当前分数最高广告；2. 任何广告不能被连续重复取出；3. 取出后有效分数自动减 1。",
                    "使用大根堆 + 上次取出暂存指针在 O(log N) 内完成 GetAd。",
                    "处理所有广告分数递减至 0 或只剩单个广告时的边界状态。"
                ]
            },
            {
                "name": "魔幻字符串对计数",
                "questions": [
                    "给定全由小写字母构成的字符串 s。若两个非空子串 s1 和 s2 包含的不同字符集合完全相同，则称它们构成魔幻字符串对。",
                    "求满足索引限制 i <= j < k 且 s[i: j+1] 与 s[j+1: k+1] 构成魔幻对的三元组 (i, j, k) 总数。",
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
        "title": "GOOGLE | Software Engineer (L5)",
        "summary": "字典模板变量替换与循环引用检测、海量日志流每日最慢查询分析系统设计。",
        "rounds": [
            {
                "name": "字典占位符字符串替换 (String Substitution)",
                "questions": [
                    "给定字典（如 {'A': 'abc', 'B': 'def'}），以及输入文本（如 '%A%_%B%'），将文本中所有以 % 包裹的 key 替换为字典中的对应 value。",
                    "若字典值中包含嵌套定义（例如 A 映射为 %B%），检测并防止循环引用 (Cycle Detection)。",
                    "实现单次线性扫描流式解析优化。"
                ]
            },
            {
                "name": "海量日志流每日最慢查询检测分析系统",
                "questions": [
                    "设计一个每天从海量查询日志流中，找出当天最慢 Query 的系统。以固定天（Fixed Daily Window）而非滑动窗口为时间切片。",
                    "针对海量日志设计高吞吐摄入管道与 Top-K / Heavy Hitters 分批聚合策略。",
                    "实现冷热数据分层与跨分区容灾机制。"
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
        "title": "GOOGLE | Software Engineer (L4)",
        "summary": "连续音符手位极差贪心扫描与指法分配、多源 BFS 拓扑最短路径。",
        "rounds": [
            {
                "name": "音符手位分组与指法分配",
                "questions": [
                    "给定一组连续音符序列，要求将其分成若干组，使得每组最大音符与最小音符的差不超过 4（模拟单手 5 指跨度）。每次换手位移动次数 moves 加 1。同时按照音符与组内最小值的差分配手指编号（0 代表拇指，4 代表小指）。",
                    "输入示例：[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]；输出：moves = 1, 指法列表 = [4, 3, 2, 1, 0, 4, 3, 2, 1, 0]。",
                    "维护区间 (max - min) 与仅判断相邻差的区别及反例分析。",
                    "贪心扩展最优性证明：组内贪心尽量多吃为什么保证换手总次数最少。"
                ]
            },
            {
                "name": "图上多源 BFS 最短路径与节点容错",
                "questions": [
                    "在分布式拓扑图上，针对突发故障节点设计多源 BFS 最短路径传播与流量重定向算法。"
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
        "title": "GOOGLE | Machine Learning Engineer (L5)",
        "summary": "工业级高通量图像特征提取与近实时在线模型推理架构。",
        "rounds": [
            {
                "name": "高通量图像检测与清洗流水线",
                "questions": [
                    "设计近实时、高吞吐的工业级图像检测与流处理清洗系统：实现废品分类与分子级图像识别。",
                    "高并发图像特征向量检索与模型在线推理链路的弹性伸缩与动态批处理 (Dynamic Batching) 优化。"
                ]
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
        "title": "GOOGLE | Software Engineer (Intern)",
        "summary": "考试成绩区间分档统计与状态转移模拟。",
        "rounds": [
            {
                "name": "成绩区间分档统计",
                "questions": [
                    "给定 N 名学生的考试成绩数组 results，按规则分类：Failed (<50%)，Passed with Honors (>80%)，其余为 Passed without Honors (50%~80% 闭区间)。",
                    "返回长度为 3 的数组：[不及格人数, 普通通过人数, 优秀通过人数]。",
                    "示例：results = [50, 80, 81, 99, 30, 77, 67] -> 返回 [1, 4, 2]；时间复杂度要求 O(N)。"
                ]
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
        "title": "GOOGLE | Software Engineer (Senior)",
        "summary": "电商售后智能体工作流设计与人机协同审批、区间差分数组与前缀和累计。",
        "rounds": [
            {
                "name": "电商售后智能体工作流设计 (Agentic Flow & Human-in-the-Loop)",
                "questions": [
                    "设计支持电商售后自动退货发起、实时库存核验、退款触发与跟进的 Agentic Flow。",
                    "设计人机协同 (Human-in-the-Loop) 机制：当退款金额异常或库存不符时，工作流如何安全挂起、等待人工审批并在通过后自动恢复执行？",
                    "实现工作流状态机持久化（Durable Execution）与幂等保证。",
                    "实现工具调用（Tool Calling）异常时的原子回滚机制。"
                ]
            },
            {
                "name": "区间差分数组与前缀和累计 (LeetCode 1109 变体)",
                "questions": [
                    "给定区间变更序列与预订变动请求，使用差分数组（Difference Array）结合前缀和（Prefix Sum）高效求解各区间的累计载荷变化。",
                    "将单次批量区间更新的时间复杂度由暴力 O(N*K) 降低至 O(N + K)。"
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
        "title": "GOOGLE | Software Engineer (Intern)",
        "summary": "保持相对顺序的双整数序列去重拓扑合并、序列唯一性判定与字典序最小化构造。",
        "rounds": [
            {
                "name": "保持相对顺序的双序列去重拓扑合并",
                "questions": [
                    "给定两个整数序列（例如: seq1 = [1, 2, 15, 8], seq2 = [2, 4, 7, 8]），判断能否将它们合并成一个不包含重复数字的单一序列，同时保持每个原始序列中数字的先后相对顺序不变。",
                    "在什么条件下合并序列是唯一的？在循环中修改哪单行代码即可完成唯一性判定？",
                    "若存在多个合法合并结果，如何构造字典序最小（Lexicographically Minimal）的序列并修改实现？",
                    "走查边界示例 [[1, 2], [1, 2]] 的执行流程与死循环规避。"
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
        "title": "META | Software Engineer (Staff)",
        "summary": "多工序流水线作业排程优化、字符约束下最大化唯一字符单词子集选取。",
        "rounds": [
            {
                "name": "流水线作业工位排程优化 (Job Shop Scheduling)",
                "questions": [
                    "多个菜品需要经过固定的工位步骤制作，每个步骤可分配给 3 名不同处理速度的工作者。目标是找出全局完成时间最短的调度排程方案。",
                    "需要统筹工位依赖、步骤顺序与资源能力，避免阻塞等待。",
                    "建立作业调度状态机模型与分支剪枝策略。"
                ]
            },
            {
                "name": "字符配额约束下的单词子集最大覆盖选取",
                "questions": [
                    "给定单词列表和一个限定字母表，要求选取单词的一个子集，在满足字符配额约束下，最大化选出单词所覆盖的唯一字符数量。",
                    "针对集合覆盖 (Set Cover) 设计回溯分支限界 (Branch & Bound) 剪枝算法。"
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
        "title": "GOOGLE | Software Engineer (Intern)",
        "summary": "二叉树整棵左右子树跨节点和与乘积关系统计、后序遍历自底向上极值维护。",
        "rounds": [
            {
                "name": "二叉树全子树跨节点关系判断",
                "questions": [
                    "给定一棵二叉树，统计满足条件的节点数量：分别从该节点的左子树和右子树中各取一个节点值，比较它们的和、乘积与当前节点值的大小。",
                    "比较范围是左右【整棵子树】的任意节点组合，而非仅限直接左右孩子。",
                    "设计后序遍历（Post-order Traversal）自底向上维护子树最值与集合，避免重复扫描达到 O(N) 时间复杂度。",
                    "当节点值允许包含负数时，处理乘积极值由负负得正产生的最值维护策略。"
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
        "title": "GOOGLE | Software Engineer (L4)",
        "summary": "生产系统低延迟架构方案设计与权衡论证。",
        "rounds": [
            {
                "name": "高并发系统低延迟架构设计与度量",
                "questions": [
                    "设计高并发线上系统大幅降低 Latency 的架构方案：",
                    "系统延迟瓶颈的精准定位、全链路跟踪与度量方法。",
                    "方案在强一致性、吞吐量与系统复杂度之间的权衡取舍 (Trade-offs)。",
                    "跨团队技术方案论证与上线后量化效果验证机制。"
                ]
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
        "title": "ANTHROPIC | Software Engineer",
        "summary": "TDD 驱动从零手写 Set 数据结构（禁用内置集合类）。",
        "rounds": [
            {
                "name": "测试驱动开发 (TDD) 从零实现 Set 集合",
                "questions": [
                    "禁用系统标准库内置 Set，严格遵循 TDD (Red -> Green -> Refactor) 循环，从零实现包含 isEmpty(), add(), contains(), remove(), size() 的自定义集合。",
                    "实现哈希冲突处理（拉链法 vs 开放寻址法）与基于负载因子的动态扩容机制。",
                    "实现泛型支持与 Null 值语义。"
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
        "title": "NVIDIA | Software Engineer (Senior)",
        "summary": "分布式任务调度器 (Job Scheduler) 核心机制设计、Exactly-Once 执行、分布式租约与指标聚合系统。",
        "rounds": [
            {
                "name": "高可靠分布式任务调度器 (Distributed Job Scheduler)",
                "questions": [
                    "设计高可靠分布式任务调度系统，保证定时任务在分布式节点中【严格只执行一次】（Exactly-Once Execution）。",
                    "设计分布式互斥机制，确保同一任务不被多个 Worker 并发抢占（分布式锁、租约机制 Lease 与心跳失效保护）。",
                    "设计 Worker 宕机时的故障转移、指数退避重试 (Exponential Backoff with Jitter) 与死信队列。"
                ]
            },
            {
                "name": "海量分布式指标收集与实时聚合架构 (Metrics Logging & Aggregation)",
                "questions": [
                    "设计支持每秒数百万指标上报的高并发流式摄入与窗口聚合系统。"
                ]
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
        "title": "OPENAI | Mobile Engineer (Senior)",
        "summary": "移动端限额保护功能设计：429 API 协议契约、多语言支持、UI 竞态处理与状态机。",
        "rounds": [
            {
                "name": "移动端限额控制系统 (Usage Limit)",
                "questions": [
                    "设计客户端使用限额控制系统：定义当用户达到限额时后端的 429 API 协议契约（状态码、Retry-After 倒计时、升级链接），并在客户端实现国际化多语言文案适配。",
                    "解决连续快速点击发送时的 UI 竞态问题，设计提示队列避免提示闪烁与状态丢弃。",
                    "设计响应式 UI 状态流与本地离线缓存的交互一致性。"
                ]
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

print(f"Generated {len(seeds)} pure problem bank seeds at {output_path}")
