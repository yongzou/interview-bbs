import hashlib
import json

questions = [
    # 1. Google L3 SWE -> Split into 3 independent questions
    {
        "id": "q-google-001",
        "company": "google",
        "role": "Software Engineer",
        "level": "L3",
        "category": "Coding",
        "title": "员工排班时间表区间切片合并",
        "requirements": [
            "给出一个人员名单和各自的排班时间表，要求返回最终合并后的排班表，显示每个互斥时间切片（开始时间，结束时间）以及该时间段内在班的所有人员名单。",
            "输入示例：roster = [['Mary', 10, 40], ['John', 30, 50], ['Peter', 50, 80], ['Crystal', 100, 150], ['Jane', 120, 180]]；输出示例：[[10, 30, ['Mary']], [30, 40, ['Mary', 'John']], [40, 50, ['John']], [50, 80, ['Peter']], [80, 100, []], [100, 120, ['Crystal']], [120, 150, ['Crystal', 'Jane']], [150, 180, ['Jane']]]。",
            "使用离散化扫描线（Line Sweep）或差分事件点优化时间复杂度至 O(N log N)。",
            "正确处理无人在班的空档期区间的边界状态。"
        ],
        "leetcode_ref": "56 Merge Intervals (变体)",
        "tags": ["line-sweep", "intervals", "array"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-001".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-google-002",
        "company": "google",
        "role": "Software Engineer",
        "level": "L3",
        "category": "Coding",
        "title": "广告调度服务类 (AdService) 设计",
        "requirements": [
            "设计广告服务类 AdService，实现 InsertAd(content: str, score: int) 和 GetAd() -> str 两个接口。",
            "GetAd 约束：1. 必须返回当前分数最高广告；2. 任何广告不能被连续重复取出；3. 取出后有效分数自动减 1。",
            "使用大根堆 + 上次取出暂存指针在 O(log N) 内完成 GetAd。",
            "处理所有广告分数递减至 0 或只剩单个广告时的边界状态。"
        ],
        "leetcode_ref": "767 Reorganize String (变体)",
        "tags": ["heap", "design", "priority-queue"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-002".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-google-003",
        "company": "google",
        "role": "Software Engineer",
        "level": "L3",
        "category": "Coding",
        "title": "魔幻字符串对计数 (字符集匹配)",
        "requirements": [
            "给定全由小写字母构成的字符串 s。若两个非空子串 s1 和 s2 包含的不同字符集合完全相同，则称它们构成魔幻字符串对。",
            "求满足索引限制 i <= j < k 且 s[i: j+1] 与 s[j+1: k+1] 构成魔幻对的三元组 (i, j, k) 总数。",
            "使用 26 位 bitmask 状态压缩优化前缀与后缀哈希计数。"
        ],
        "leetcode_ref": None,
        "tags": ["bitmask", "string", "hashmap"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-003".encode()).hexdigest(),
        "status": "approved"
    },

    # 2. Google L5 SWE -> Split into Coding and System Design
    {
        "id": "q-google-004",
        "company": "google",
        "role": "Software Engineer",
        "level": "L5",
        "category": "Coding",
        "title": "字典占位符字符串替换与环检测",
        "requirements": [
            "给定字典（如 {'A': 'abc', 'B': 'def'}），以及输入文本（如 '%A%_%B%'），将文本中所有以 % 包裹的 key 替换为字典中的对应 value。",
            "若字典值中包含嵌套定义（例如 A 映射为 %B%），检测并防止循环引用 (Cycle Detection)。",
            "实现单次线性扫描流式解析优化。"
        ],
        "leetcode_ref": None,
        "tags": ["string", "graph", "cycle-detection"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-004".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-google-005",
        "company": "google",
        "role": "Software Engineer",
        "level": "L5",
        "category": "System Design",
        "title": "海量日志流每日最慢查询检测分析系统",
        "requirements": [
            "设计一个每天从海量查询日志流中，找出当天最慢 Query 的系统。以固定天（Fixed Daily Window）而非滑动窗口为时间切片。",
            "针对海量日志设计高吞吐摄入管道与 Top-K / Heavy Hitters 分批聚合策略。",
            "实现冷热数据分层与跨分区容灾机制。"
        ],
        "leetcode_ref": None,
        "tags": ["system-design", "big-data", "top-k", "stream-processing"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-005".encode()).hexdigest(),
        "status": "approved"
    },

    # 3. Google L4 SWE -> Split into Coding and BFS
    {
        "id": "q-google-006",
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "连续音符手位极差贪心扫描与指法分配",
        "requirements": [
            "给定一组连续音符序列，要求将其分成若干组，使得每组最大音符与最小音符的差不超过 4（模拟单手 5 指跨度）。每次换手位移动次数 moves 加 1。同时按照音符与组内最小值的差分配手指编号（0 代表拇指，4 代表小指）。",
            "输入示例：[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]；输出：moves = 1, 指法列表 = [4, 3, 2, 1, 0, 4, 3, 2, 1, 0]。",
            "维护区间 (max - min) 与仅判断相邻差的区别及反例分析。",
            "贪心扩展最优性证明：组内贪心尽量多吃为什么保证换手总次数最少。"
        ],
        "leetcode_ref": None,
        "tags": ["greedy", "sliding-window", "array"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-006".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-google-007",
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "分布式拓扑图上故障服务器多源 BFS 最短路径",
        "requirements": [
            "在分布式拓扑图上，针对突发故障节点设计多源 BFS 最短路径传播与流量重定向算法。",
            "分析多源并发广播时的去重机制与时间复杂度界限。"
        ],
        "leetcode_ref": None,
        "tags": ["bfs", "graph", "shortest-path"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-007".encode()).hexdigest(),
        "status": "approved"
    },

    # 4. Google ML
    {
        "id": "q-google-008",
        "company": "google",
        "role": "Machine Learning Engineer",
        "level": "L5",
        "category": "ML Architecture",
        "title": "工业级高通量图像特征提取与在线模型推理架构",
        "requirements": [
            "设计近实时、高吞吐的工业级图像检测与流处理清洗系统：实现废品分类与分子级图像识别。",
            "高并发图像特征向量检索与模型在线推理链路的弹性伸缩与动态批处理 (Dynamic Batching) 优化。"
        ],
        "leetcode_ref": None,
        "tags": ["ml-engineering", "data-pipeline", "cv", "system-design"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-008".encode()).hexdigest(),
        "status": "approved"
    },

    # 5. Google Intern OA
    {
        "id": "q-google-009",
        "company": "google",
        "role": "Software Engineer",
        "level": "Intern",
        "category": "Coding",
        "title": "数组线性分档统计 (Array Categorization)",
        "requirements": [
            "给定 N 名学生的考试成绩数组 results，按规则分类：Failed (<50%)，Passed with Honors (>80%)，其余为 Passed without Honors (50%~80% 闭区间)。",
            "返回长度为 3 的数组：[不及格人数, 普通通过人数, 优秀通过人数]。",
            "输入示例：results = [50, 80, 81, 99, 30, 77, 67] -> 返回 [1, 4, 2]；时间复杂度要求严格 O(N)。"
        ],
        "leetcode_ref": None,
        "tags": ["array", "basic"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-009".encode()).hexdigest(),
        "status": "approved"
    },

    # 6. Google Senior FDE -> Split into System Design & Coding!
    {
        "id": "q-google-010",
        "company": "google",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "System Design",
        "title": "电商售后智能体工作流设计 (Agentic Flow & Human-in-the-Loop)",
        "requirements": [
            "设计支持电商售后自动退货发起、实时库存核验、退款触发与跟进的 Agentic Flow。",
            "设计人机协同 (Human-in-the-Loop) 机制：当退款金额异常或库存不符时，工作流如何安全挂起、等待人工审批并在通过后自动恢复执行？",
            "实现工作流状态机持久化（Durable Execution）与幂等保证。",
            "实现工具调用（Tool Calling）异常时的原子回滚机制。"
        ],
        "leetcode_ref": None,
        "tags": ["agentic-flow", "hitl", "system-design", "state-machine"],
        "interview_date": "2026-11-05",
        "content_hash": hashlib.sha256("q-google-010".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-google-011",
        "company": "google",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "Coding",
        "title": "区间差分数组与前缀和累计 (Differential Array & Prefix Sum)",
        "requirements": [
            "给定区间变更序列与预订变动请求，使用差分数组（Difference Array）结合前缀和（Prefix Sum）高效求解各区间的累计载荷变化。",
            "将单次批量区间更新的时间复杂度由暴力 O(N*K) 降低至 O(N + K)。"
        ],
        "leetcode_ref": "1109 Corporate Flight Bookings",
        "tags": ["prefix-sum", "difference-array", "coding"],
        "interview_date": "2026-11-05",
        "content_hash": hashlib.sha256("q-google-011".encode()).hexdigest(),
        "status": "approved"
    },

    # 7. Google PhD Intern
    {
        "id": "q-google-012",
        "company": "google",
        "role": "Software Engineer",
        "level": "Intern",
        "category": "Coding",
        "title": "保持相对顺序的双序列去重拓扑合并",
        "requirements": [
            "给定两个整数序列（例如: seq1 = [1, 2, 15, 8], seq2 = [2, 4, 7, 8]），判断能否将它们合并成一个不包含重复数字的单一序列，同时保持每个原始序列中数字的先后相对顺序不变。",
            "在什么条件下合并序列是唯一的？在循环中修改哪单行代码即可完成唯一性判定？",
            "若存在多个合法合并结果，如何构造字典序最小（Lexicographically Minimal）的序列并修改实现？",
            "走查边界示例 [[1, 2], [1, 2]] 的执行流程与死循环规避。"
        ],
        "leetcode_ref": None,
        "tags": ["topological-sort", "greedy", "coding"],
        "interview_date": "2026-11-11",
        "content_hash": hashlib.sha256("q-google-012".encode()).hexdigest(),
        "status": "approved"
    },

    # 8. Meta Staff SWE -> Split into 2 Coding problems
    {
        "id": "q-meta-001",
        "company": "meta",
        "role": "Software Engineer",
        "level": "Staff",
        "category": "Coding",
        "title": "流水线作业工位排程优化 (Job Shop Scheduling)",
        "requirements": [
            "多个菜品需要经过固定的工位步骤制作，每个步骤可分配给 3 名不同处理速度的工作者。目标是找出全局完成时间最短的调度排程方案。",
            "统筹工位依赖、步骤顺序与资源能力，避免阻塞等待。",
            "建立作业调度状态机模型与分支剪枝策略。"
        ],
        "leetcode_ref": None,
        "tags": ["scheduling", "dynamic-programming", "backtracking"],
        "interview_date": "2026-11-10",
        "content_hash": hashlib.sha256("q-meta-001".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-meta-002",
        "company": "meta",
        "role": "Software Engineer",
        "level": "Staff",
        "category": "Coding",
        "title": "字符配额约束下的单词子集最大覆盖选取",
        "requirements": [
            "给定单词列表和一个限定字母表，要求选取单词的一个子集，在满足字符配额约束下，最大化选出单词所覆盖的唯一字符数量。",
            "针对集合覆盖 (Set Cover) 设计回溯分支限界 (Branch & Bound) 剪枝算法。"
        ],
        "leetcode_ref": None,
        "tags": ["set-cover", "branch-and-bound", "greedy"],
        "interview_date": "2026-11-10",
        "content_hash": hashlib.sha256("q-meta-002".encode()).hexdigest(),
        "status": "approved"
    },

    # 9. Google Intern VO
    {
        "id": "q-google-013",
        "company": "google",
        "role": "Software Engineer",
        "level": "Intern",
        "category": "Coding",
        "title": "二叉树全子树跨节点极值与乘积关系判断",
        "requirements": [
            "给定一棵二叉树，统计满足条件的节点数量：分别从该节点的左子树和右子树中各取一个节点值，比较它们的和、乘积与当前节点值的大小。",
            "比较范围是左右【整棵子树】的任意节点组合，而非仅限直接左右孩子。",
            "设计后序遍历（Post-order Traversal）自底向上维护子树最值与集合，避免重复扫描达到 O(N) 时间复杂度。",
            "当节点值允许包含负数时，处理乘积极值由负负得正产生的最值维护策略。"
        ],
        "leetcode_ref": None,
        "tags": ["tree", "post-order", "recursion"],
        "interview_date": "2026-11-10",
        "content_hash": hashlib.sha256("q-google-013".encode()).hexdigest(),
        "status": "approved"
    },

    # 10. Google L4 Latency
    {
        "id": "q-google-014",
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "System Design",
        "title": "高并发线上系统低延迟优化架构设计与度量",
        "requirements": [
            "设计高并发线上系统大幅降低 Latency 的架构方案：",
            "系统延迟瓶颈的精准定位、全链路跟踪与度量方法。",
            "方案在强一致性、吞吐量与系统复杂度之间的权衡取舍 (Trade-offs)。",
            "方案上线后的量化效果监控与回滚保护机制。"
        ],
        "leetcode_ref": None,
        "tags": ["latency", "system-design", "architecture"],
        "interview_date": None,
        "content_hash": hashlib.sha256("q-google-014".encode()).hexdigest(),
        "status": "approved"
    },

    # 11. Anthropic
    {
        "id": "q-anthropic-001",
        "company": "anthropic",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "Coding",
        "title": "测试驱动开发 (TDD) 从零实现 Set 集合类",
        "requirements": [
            "禁用系统标准库内置 Set，严格遵循 TDD (Red -> Green -> Refactor) 循环，从零实现包含 isEmpty(), add(), contains(), remove(), size() 的自定义集合。",
            "实现哈希冲突处理（拉链法 vs 开放寻址法）与基于负载因子的动态扩容机制。",
            "实现泛型支持与 Null 值语义。"
        ],
        "leetcode_ref": "705 Design HashSet",
        "tags": ["tdd", "data-structures", "hashset"],
        "interview_date": "2026-11-07",
        "content_hash": hashlib.sha256("q-anthropic-001".encode()).hexdigest(),
        "status": "approved"
    },

    # 12. Nvidia -> Split into 2 System Design questions
    {
        "id": "q-nvidia-001",
        "company": "nvidia",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "System Design",
        "title": "高可靠分布式任务调度器 (Distributed Job Scheduler) 设计",
        "requirements": [
            "设计高可靠分布式任务调度系统，保证定时任务在分布式节点中【严格只执行一次】（Exactly-Once Execution）。",
            "设计分布式互斥机制，确保同一任务不被多个 Worker 并发抢占（分布式锁、租约机制 Lease 与心跳失效保护）。",
            "设计 Worker 宕机时的故障转移、指数退避重试 (Exponential Backoff with Jitter) 与死信队列。"
        ],
        "leetcode_ref": None,
        "tags": ["job-scheduler", "distributed-systems", "lease", "system-design"],
        "interview_date": "2026-11-04",
        "content_hash": hashlib.sha256("q-nvidia-001".encode()).hexdigest(),
        "status": "approved"
    },
    {
        "id": "q-nvidia-002",
        "company": "nvidia",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "System Design",
        "title": "海量分布式指标收集与实时聚合架构 (Metrics Logging & Aggregation)",
        "requirements": [
            "设计支持每秒数百万指标上报的高并发流式摄入与时间窗口聚合系统。",
            "处理网络抖动、乱序到达与延迟指标的时间滑动窗口修正机制。"
        ],
        "leetcode_ref": None,
        "tags": ["metrics", "aggregation", "big-data", "system-design"],
        "interview_date": "2026-11-04",
        "content_hash": hashlib.sha256("q-nvidia-002".encode()).hexdigest(),
        "status": "approved"
    },

    # 13. OpenAI
    {
        "id": "q-openai-001",
        "company": "openai",
        "role": "Mobile Engineer",
        "level": "Senior",
        "category": "Mobile System Design",
        "title": "移动客户端限额控制系统 (Usage Limit) 与状态机设计",
        "requirements": [
            "设计客户端使用限额控制系统：定义当用户达到限额时后端的 429 API 协议契约（状态码、Retry-After 倒计时、升级链接），并在客户端实现国际化多语言文案适配。",
            "解决连续快速点击发送时的 UI 竞态问题，设计提示队列避免提示闪烁与状态丢弃。",
            "设计响应式 UI 状态流与本地离线缓存的交互一致性。"
        ],
        "leetcode_ref": None,
        "tags": ["mobile-system-design", "rate-limit", "state-machine"],
        "interview_date": "2026-11-03",
        "content_hash": hashlib.sha256("q-openai-001".encode()).hexdigest(),
        "status": "approved"
    },

    # 14. Google (Newly Crawled 2026-11-25)
    {
        "id": "q-google-014",
        "company": "google",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "Coding",
        "title": "有向道路图最小反向行驶次数与加权收费路径 (0-1 BFS / Dijkstra)",
        "requirements": [
            "给定一组有向道路连接点 (u, v)。要求计算从起点到终点所需反向行驶的最少道路次数。",
            "将问题建模为 0-1 权值图：正向边 u -> v 权重设为 0，反向边 v -> u 权重设为 1。使用双端队列（Deque）实现 0-1 BFS，权值为 0 的边插到队头，权值为 1 的边插到队尾，在 O(V + E) 时间内求解最优路径。",
            "进阶扩展：若每条反向道路设有不同的收费代价（Toll），将算法平滑扩展至带优先队列的小顶堆 Dijkstra 算法求最低费用路径。"
        ],
        "leetcode_ref": "1368 Minimum Cost to Make at Least One Valid Path (变体)",
        "tags": ["graph", "0-1-bfs", "dijkstra", "shortest-path"],
        "interview_date": "2026-11-25",
        "content_hash": hashlib.sha256("q-google-014".encode()).hexdigest(),
        "status": "approved"
    }
]

output_path = "/Users/yong/Workplace/interview-bbs/src/data/seed-experiences.json"
with open(output_path, "w", encoding="utf-8") as f:
    json.dump(questions, f, ensure_ascii=False, indent=2)

print(f"Successfully generated {len(questions)} split standalone question records at {output_path}")
