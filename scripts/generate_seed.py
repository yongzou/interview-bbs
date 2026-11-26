import hashlib
import json
import uuid

seeds = [
    {
        "id": "c1f10001-0000-4000-8000-000000000001",
        "company": "google",
        "role": "SWE",
        "level": "L3",
        "interview_date": None,
        "title": "Google SWE L3 面经",
        "summary": "包含 4 轮 Onsite：排班区间合并、Googlyness 行为面试、广告服务状态机（最高分/防连续/递减）、魔幻字符对匹配计数。",
        "rounds": [
            {
                "name": "Round 1: Coding (排班时间表区间合并)",
                "questions": [
                    "给出一个人员名单和各自的排班时间表，要求返回最终合并后的排班表，显示每个互斥时间切片（开始时间，结束时间）以及该时间段内在班的所有人员名单。",
                    "输入示例：roster = [['Mary', 10, 40], ['John', 30, 50], ['Peter', 50, 80], ['Crystal', 100, 150], ['Jane', 120, 180]]",
                    "输出示例：[[10, 30, ['Mary']], [30, 40, ['Mary', 'John']], [40, 50, ['John']], [50, 80, ['Peter']], [80, 100, []], [100, 120, ['Crystal']], [120, 150, ['Crystal', 'Jane']], [150, 180, ['Jane']]]"
                ],
                "follow_ups": [
                    "如何优化离散化扫描线（Line Sweep）或差分事件点的时间复杂度？",
                    "空档期（无人在班的区间）的处理边界。"
                ]
            },
            {
                "name": "Round 2: Googlyness & Leadership",
                "questions": [
                    "深度挖掘简历中的核心项目：在面对架构争议和不可预见的工程延期时，具体如何推进解决？",
                    "跨团队沟通与合作中的挑战与复盘。"
                ],
                "follow_ups": []
            },
            {
                "name": "Round 3: System / Class Design (AdService 广告服务类)",
                "questions": [
                    "实现一个广告服务类 AdService，包含两个 API：InsertAd(content: str, score: int) 和 GetAd() -> str。",
                    "GetAd 必须满足三项约束：1. 每次必须返回当前分数最高的广告；2. 任何广告都不能被连续重复取出；3. 广告被取出后其有效分数减 1。"
                ],
                "follow_ups": [
                    "如何选用合适的数据结构（大根堆 + 上次取出暂存指针，或跳表/红黑树）在 O(log N) 内完成 GetAd？",
                    "当所有广告分数递减到 0 或只剩单个广告时的边界处理。"
                ]
            },
            {
                "name": "Round 4: Coding (魔幻字符串对计数)",
                "questions": [
                    "给定全由小写字母构成的字符串 s。如果两个非空子串 s1 和 s2 所包含的不同字符集合完全相同，则称它们构成魔幻字符串对。",
                    "求满足索引限制 i <= j < k 且 s1 (s[i: j+1]) 与 s2 (s[j+1: k+1]) 构成魔幻对的三元组 (i, j, k) 总数。"
                ],
                "follow_ups": [
                    "字符集大小至多 26，如何用位掩码（bitmask 状态压缩）快速预处理和哈希统计？"
                ]
            }
        ],
        "questions": [
            "员工排班区间离散切片合并 (Line Sweep / Interval Split)",
            "AdService 广告服务：大顶堆调度 + 防连续重复 + 分数动态衰减",
            "魔幻字符串对匹配计数：双子串字符集相同 (Bitmask + 前后缀哈希计数)"
        ],
        "leetcode_refs": ["56 Merge Intervals (变体)", "767 Reorganize String (变体)"],
        "tags": ["coding", "line-sweep", "heap", "bitmask", "string", "intervals"],
        "content_hash": hashlib.sha256("google_l3_swe_roster_adservice_magical".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000002",
        "company": "google",
        "role": "SWE",
        "level": "L5",
        "interview_date": None,
        "title": "Google SWE L5 面经",
        "summary": "包含 3 轮：字典占位符字符串替换、BigQuery 每日最慢查询分析系统设计、算法题。",
        "rounds": [
            {
                "name": "Round 1: Coding (String Substitution 模板变量替换)",
                "questions": [
                    "给定字典（如 {'A': 'abc', 'B': 'def'}），以及输入文本（如 '%A%_%B%'），将文本中所有以 %包裹的 key 替换为字典中的对应 value。"
                ],
                "follow_ups": [
                    "如果字典中包含嵌套定义（例如 A 的值包含 %B%），如何检测并防止循环引用 (Cycle Detection)？",
                    "大规模模板渲染时的流式/单次扫描优化。"
                ]
            },
            {
                "name": "Round 2: System Design (BigQuery 日常最慢查询检测分析系统)",
                "questions": [
                    "设计一个每天从海量 BigQuery 查询日志中，找出当天最慢 Query 的系统。注意：以固定天（Fixed Daily Window）而非滑动窗口为单位。"
                ],
                "follow_ups": [
                    "日志摄入管道吞吐估算、Top-K / Heavy Hitters 实时与离线分批聚合。",
                    "冷热数据分层与跨分区容错机制。"
                ]
            },
            {
                "name": "Round 3: Coding (Tree / Graph Search)",
                "questions": [
                    "树形与图结构算法题目：节点依赖分析与状态搜索。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "字典模板变量替换 (String Substitution with %keys% & Cycle Detection)",
            "分布式日志分析系统：从 BigQuery 日志流中提取每日 Top-1 最慢查询",
            "树与图搜索"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "string", "system-design", "big-data", "top-k"],
        "content_hash": hashlib.sha256("google_l5_onsite_string_sub_bigquery".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000003",
        "company": "google",
        "role": "SWE",
        "level": "L4",
        "interview_date": None,
        "title": "Google SWE 算法复盘 (贪心区间扫描 & BFS 追问)",
        "summary": "音符连续分组与手位指法分配（区间极差 <= 4 贪心扫描），并深度探讨 BFS 最短路径与服务器容错追问。",
        "rounds": [
            {
                "name": "Round 1: Coding (生活化算法：音符手位分组与指法分配)",
                "questions": [
                    "给定一组连续音符序列，要求将其分成若干组，使得每组最大音符与最小音符的差不超过 4（模拟单手 5 指跨度）。每次换手手位移动次数 moves 加 1。同时按照音符与组内最小值的差分配手指编号（0 代表拇指，4 代表小指）。",
                    "输入：[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]",
                    "输出：moves = 1, 指法列表 = [4, 3, 2, 1, 0, 4, 3, 2, 1, 0]"
                ],
                "follow_ups": [
                    "为什么必须维护每组的 (max - min) 而不能仅看相邻音符之差？",
                    "贪心策略最优性证明：组内贪心扩展为什么保证换手总次数最少？",
                    "若音符包含黑键（非连续整数）或双手交替弹奏时的状态扩展。"
                ]
            }
        ],
        "questions": [
            "音符连续手位分组与指法分配：从左向右维护区间最大最小值极差 <= 4 的贪心算法",
            "图上故障服务器多源 BFS 最短路径与容灾追问"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "greedy", "interval", "sliding-window", "bfs"],
        "content_hash": hashlib.sha256("google_coding_notes_greedy_bfs".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000004",
        "company": "google",
        "role": "ML Data Engineer",
        "level": "L5",
        "interview_date": None,
        "title": "Google X (Moonshot) ML Data Engineer 面经",
        "summary": "Google X 创新项目组：高通量分子级别材料图像识别流处理管道、数据特征工程与模型推理链路。",
        "rounds": [
            {
                "name": "Round 1: Domain & System Architecture",
                "questions": [
                    "塑料废品回收分子级图像识别管道架构：如何设计近实时、高吞吐的工业视觉检测数据摄入与清洗系统？",
                    "大批量图像特征向量检索与模型在线推理流水线优化。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "工业级视觉识别数据处理管道：分子级材料检测与高并发图像流离线/实时特征工程"
        ],
        "leetcode_refs": [],
        "tags": ["ml-engineering", "data-pipeline", "system-design", "cv"],
        "content_hash": hashlib.sha256("google_x_moonshot_ml_data_engineer".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000005",
        "company": "google",
        "role": "Intern",
        "level": "Intern",
        "interview_date": None,
        "title": "Google 2027 SWE Intern OA",
        "summary": "Google 2027 校园招聘在线评估：学生成绩区间分桶统计、指令序列模拟匹配。",
        "rounds": [
            {
                "name": "Round 1: Online Assessment (Q1 学生考试成绩区间统计)",
                "questions": [
                    "有 N 名学生参加考试，成绩为 results[K]。分类规则：Failed (<50%)，Passed with Honors (>80%)，Passed without Honors (50%~80% 闭区间)。",
                    "返回长度为 3 的数组：[不及格人数, 普通通过人数, 优秀通过人数]。",
                    "示例：results = [50, 80, 81, 99, 30, 77, 67] -> 返回 [1, 4, 2]"
                ],
                "follow_ups": []
            },
            {
                "name": "Round 2: Online Assessment (Q2 规则指令匹配模拟)",
                "questions": [
                    "按照指定状态转移规则序列处理命令流，验证合法性并输出最终上下文状态。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "考试成绩分档聚合：单次遍历分段统计 (Array Count)",
            "指令流按规则状态转移模拟"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "oa", "array", "intern"],
        "content_hash": hashlib.sha256("google_2027_intern_oa_exam_scores".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000006",
        "company": "google",
        "role": "FDE",
        "level": "Senior",
        "interview_date": "2026-11-05",
        "title": "Google Senior FDE 面经",
        "summary": "包含两轮：自动退货/库存核对/退款状态查询的 Agentic Flow 系统设计（含人机协同 HITL）、差分数组与前缀和算法题。",
        "rounds": [
            {
                "name": "Round 1: Role-Based Knowledge / System (Agentic Flow 智能体工作流设计)",
                "questions": [
                    "设计一个具备自治能力的 Agentic Flow，涵盖自动退货发起、实时库存核验、退款触发、退款状态跟进全流程。",
                    "必须设计 Human-in-the-Loop (HITL) 机制：当退款金额超过阈值或库存异常时，如何优雅中断并等待人工介入审批，审批完成后继续恢复执行？"
                ],
                "follow_ups": [
                    "工作流状态机持久化（Durable Execution）与幂等重试保障。",
                    "工具调用（Tool Calling）过程中的异常容错与回滚机制。"
                ]
            },
            {
                "name": "Round 2: Coding (前缀和与差分序列 Prefix Sum & Difference Array)",
                "questions": [
                    "给定航班/区间预订数据与变更请求，使用差分数组（Differential Sequence）结合前缀和（Prefix Sum）高效求解各区间的累计载客量变化。"
                ],
                "follow_ups": [
                    "时间复杂度降低至 O(N + K)，空间复杂度 O(N)。"
                ]
            }
        ],
        "questions": [
            "Agentic Flow 工作流设计：电商售后自动退货退款与人机协同 (HITL) 审批中断/恢复",
            "差分数组与前缀和区间累计 (LeetCode 1109 Corporate Flight Bookings)"
        ],
        "leetcode_refs": ["1109 Corporate Flight Bookings"],
        "tags": ["fde", "agentic-flow", "hitl", "system-design", "prefix-sum", "difference-array", "coding"],
        "content_hash": hashlib.sha256("google_senior_fde_agentic_flow_prefix_sum".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000007",
        "company": "google",
        "role": "SDE Intern",
        "level": "PhD Intern",
        "interview_date": "2026-11-11",
        "title": "Google 2027 Summer PhD SDE Intern 面经",
        "summary": "保持相对顺序的双整数序列去重合并、唯一性判定行级改动与字典序最小合并序列求解。",
        "rounds": [
            {
                "name": "Round 1: Coding (保持相对顺序的双整数序列合并去重)",
                "questions": [
                    "给定两个整数序列作为输入（例如: seq1 = [1, 2, 15, 8], seq2 = [2, 4, 7, 8]），判断能否将它们合并成一个不包含重复数字的单一序列，同时保持每个原始序列中数字的先后相对顺序不变。"
                ],
                "follow_ups": [
                    "合并结果在什么条件下是唯一的？在循环中修改哪单行代码即可完成唯一性判定？",
                    "如果存在多个合法合并结果，如何求出字典序最小（Lexicographically Minimal）的序列并修改实现？",
                    "走查边界示例 [[1, 2], [1, 2]] 的执行流程。"
                ]
            }
        ],
        "questions": [
            "保持相对顺序的双序列去重拓扑合并 (Topological Order / Greedy Merge)",
            "合并序列唯一性判定与字典序最小化构造"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "topological-sort", "greedy", "intern", "phd"],
        "content_hash": hashlib.sha256("google_phd_sde_intern_sequence_merge".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000008",
        "company": "meta",
        "role": "SWE",
        "level": "E6",
        "interview_date": "2026-11-10",
        "title": "Meta SWE E6 面经",
        "summary": "包含 2 轮 AI 辅助编码面试：厨房多菜品多工位厨师任务排程（流水线作业调度）以及字母表约束下的最大化唯一字符单词子集选取。",
        "rounds": [
            {
                "name": "Round 1: AI Coding 1 (Kitchen Orders 工位排程优化)",
                "questions": [
                    "A kitchen has to cook an order made of several dishes. Each dish follows a recipe, which is a fixed sequence of station steps, and you assign every step to one of three chefs. The goal is to finish the whole order as fast as possible.",
                    "不仅要为每个步骤挑选最快厨师，而且不同菜品步骤间的排程顺序对完成时间至关重要。需编写调度算法寻找最优执行序列使得全局耗时最短。"
                ],
                "follow_ups": [
                    "工位依赖与流水线排程的启发式/动态规划建模。",
                    "利用 AI 编写测试用例与边界约束（资源竞争与死锁规避）。"
                ]
            },
            {
                "name": "Round 2: AI Coding 2 (Maximize Unique Characters 单词子集选取)",
                "questions": [
                    "给定单词列表和一个限定字母表，要求选取单词的一个子集，在满足指定字符配额约束的前提下，最大化选出单词所覆盖的唯一字符数量。"
                ],
                "follow_ups": [
                    "集合覆盖问题（Set Cover）贪心近似解与回溯分支限界剪枝。"
                ]
            }
        ],
        "questions": [
            "厨房多菜品跨工位最优流水线调度 (Job Shop Scheduling)",
            "字母表限制下的最大化唯一字符单词子集选择 (Set Cover / Branch & Bound)"
        ],
        "leetcode_refs": [],
        "tags": ["meta", "e6", "ai-coding", "scheduling", "backtracking", "greedy"],
        "content_hash": hashlib.sha256("meta_e6_kitchen_orders_unique_chars".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000009",
        "company": "google",
        "role": "SWE Intern",
        "level": "Intern",
        "interview_date": "2026-11-10",
        "title": "Google SWE 2027 Intern VO 面经",
        "summary": "二叉树整棵左右子树跨节点和与乘积关系统计、后序遍历全局信息维护。",
        "rounds": [
            {
                "name": "Round 1: Coding (二叉树全子树跨节点统计)",
                "questions": [
                    "给定一棵二叉树，统计满足特定条件的节点总数。条件定义：分别从该节点的左子树和右子树中各取一个节点值，比较它们的和、乘积与当前节点值的大小。",
                    "核心要求：比较范围是左右【整棵子树】的任意节点组合，而非仅限直接左右孩子。"
                ],
                "follow_ups": [
                    "如何通过后序遍历（Post-order Traversal）自底向上维护子树的最值、乘积跨度与集合信息，避免重复扫描达到 O(N)？",
                    "当节点值允许包含负数时，乘积极值可能由负负得正产生，该如何正确维护 min/max？",
                    "只有单侧子树或叶子节点时的边界条件确认。"
                ]
            }
        ],
        "questions": [
            "二叉树全子树跨节点和与积关系判断：后序遍历自底向上 O(N) 极值与状态维护"
        ],
        "leetcode_refs": [],
        "tags": ["coding", "tree", "post-order", "recursion", "intern"],
        "content_hash": hashlib.sha256("google_swe_intern_vo_binary_tree_subtrees".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000010",
        "company": "google",
        "role": "SWE",
        "level": "L4",
        "interview_date": None,
        "title": "Google SWE L4 Solution Design 面经",
        "summary": "生产环境系统降低 Latency 设计方案深度复盘、Design Doc 推进与技术权衡探讨。",
        "rounds": [
            {
                "name": "Round 1: Solution Design & Technical Deep Dive",
                "questions": [
                    "围绕候选人在生产环境落地的大幅降低系统 Latency 的实际架构设计展开深度挖掘：",
                    "1. Latency 瓶颈最初是如何被定位与度量的？",
                    "2. 最终技术方案与备选方案之间的 Trade-offs（一致性、吞吐量、复杂度）是什么？",
                    "3. Design Doc 是如何结构化呈现的？如何向 Senior / Staff 工程师及管理层论证并取得 Buy-in？",
                    "4. 项目推进过程中遭遇了哪些 Pushback，如何拆解阻力？最终上线后的量化指标是否符合预期？"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "生产系统低延迟 (Latency Reduction) 架构方案深度复盘与 Trade-off 论证",
            "工程方案说服力与 Design Doc 推进落地 (Technical Leadership)"
        ],
        "leetcode_refs": [],
        "tags": ["solution-design", "latency", "system-design", "behavioral", "leadership"],
        "content_hash": hashlib.sha256("google_l4_solution_design_latency".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000011",
        "company": "anthropic",
        "role": "MTS",
        "level": "Senior",
        "interview_date": "2026-11-07",
        "title": "Anthropic MTS 技术结对编程 (Java TDD Custom Set)",
        "summary": "60 分钟 Collaborative Pairing：严格遵循 TDD (Red-Green-Refactor) 从零实现自定义 Set 数据结构（禁用标准库）。",
        "rounds": [
            {
                "name": "Round 1: Collaborative Pairing (TDD 手写 Set 数据结构)",
                "questions": [
                    "面试官共享 IDE 进行结对编程，候选人口述思路与测试用例，面试官打字协作。",
                    "严格遵循 Test-Driven Development (TDD) 的 Red -> Green -> Refactor 循环：每一步先写一个必将 Fail 的单元测试（JUnit），再编写使测试通过的最小生产代码，逐步演进。",
                    "禁止使用 java.util.*，从零演进一个具备完整基础语义的自定义 Set（包括 isEmpty(), add(), contains(), remove(), size() 等）。"
                ],
                "follow_ups": [
                    "哈希冲突处理（拉链法 vs 开放寻址法）与负载因子动态扩容契机。",
                    "泛型支持与 Null 值语义处理。"
                ]
            }
        ],
        "questions": [
            "结对编程与 TDD 驱动：从零实现自定义 Set 数据结构 (Custom Set without java.util)",
            "红绿重构周期 (Red-Green-Refactor) 与代码协作"
        ],
        "leetcode_refs": ["705 Design HashSet"],
        "tags": ["anthropic", "tdd", "pairing", "java", "data-structures", "hashset"],
        "content_hash": hashlib.sha256("anthropic_mts_tdd_custom_set".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000012",
        "company": "nvidia",
        "role": "Senior SDE",
        "level": "Senior",
        "interview_date": "2026-11-04",
        "title": "Nvidia Senior SDE 面经",
        "summary": "分布式任务调度系统 (Job Scheduler) 核心机制深挖、OAuth 鉴权与分布式监控聚合系统架构。",
        "rounds": [
            {
                "name": "Round 1: System Design & Architecture Deep Dive",
                "questions": [
                    "针对分布式任务调度器（Job Scheduler）的设计深挖：",
                    "1. 如何确保一个定时/触发任务（Scheduled Work）在分布式集群中【严格只执行一次】（Exactly-Once Execution）？",
                    "2. 如何确保同一任务不被多个分布式 Executor 同时竞争抢占（分布式锁、租约机制 Lease 与心跳失效保护）？",
                    "3. 任务执行节点宕机时的故障恢复、指数退避重试（Fallback & Retry with Jitter）以及死信队列设计？",
                    "4. 扩展讨论：分布式指标收集与实时聚合系统架构 (Distributed Metrics Logging & Aggregation)。"
                ],
                "follow_ups": []
            }
        ],
        "questions": [
            "分布式任务调度器 (Distributed Job Scheduler)：严格单次执行与分布式租约抢占保护",
            "分布式高并发指标收集与聚合系统架构 (Metrics Logging & Aggregation)"
        ],
        "leetcode_refs": [],
        "tags": ["nvidia", "senior", "system-design", "job-scheduler", "distributed-systems", "lease"],
        "content_hash": hashlib.sha256("nvidia_senior_sde_job_scheduler_metrics".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "c1f10001-0000-4000-8000-000000000013",
        "company": "openai",
        "role": "Android Engineer",
        "level": "Senior",
        "interview_date": "2026-11-03",
        "title": "OpenAI Android Engineer 面经",
        "summary": "ChatGPT 移动端 Usage Limit 功能设计：API 协议（Retry-After / Upgrade Link）、国际化、Compose 状态管理与 SnackBar 竞态处理。",
        "rounds": [
            {
                "name": "Round 1: Mobile System & API Design (ChatGPT App Usage Limit)",
                "questions": [
                    "为 ChatGPT 移动客户端设计使用额度超限（Usage Limit Exceeded）功能：",
                    "1. API 响应契约：当用户消息超限时，后端 API 应返回哪些结构化信息（状态码 429、超限类型、Retry-After 倒计时、Plus 升级深度链接）？客户端如何优雅支持多语言国际化文案？",
                    "2. 客户端展示交互：使用 SnackBar 弹出提示并展示升级超链接。在 Jetpack Compose 中应如何管理 UI 状态？",
                    "3. 边缘场景与竞态：当用户在极短时间内快速连续点击发送两条消息，如何避免 SnackBar 重复闪烁或丢失？SnackBar 队列机制与超时机制如何设计？"
                ],
                "follow_ups": [
                    "第二关：Compose UI 与本地数据流响应式交互架构 (ViewModel + StateFlow + Repository)。"
                ]
            }
        ],
        "questions": [
            "ChatGPT App 客户端使用限额设计：API 契约 (429 Rate Limit)、Compose 状态机与 SnackBar 竞态处理",
            "Android Jetpack Compose 响应式 UI 与数据交互流"
        ],
        "leetcode_refs": [],
        "tags": ["openai", "android", "mobile-system-design", "jetpack-compose", "rate-limit"],
        "content_hash": hashlib.sha256("openai_android_chatgpt_usage_limit".encode()).hexdigest(),
        "status": "approved"
    }
]

output_path = "/Users/yong/Workplace/interview-bbs/src/data/seed-experiences.json"
import os
os.makedirs(os.path.dirname(output_path), exist_ok=True)
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(seeds, f, ensure_ascii=False, indent=2)

print(f"Successfully generated {len(seeds)} clean structured seed experiences at {output_path}")
