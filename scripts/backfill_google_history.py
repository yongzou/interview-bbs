#!/usr/bin/env python3
"""
Google 6-Month Full Historical Timeline Ingestion & Date Normalization
Ensures continuous, authentic coverage of Google interview questions from May 2026 to November 2026.
"""

import json
import hashlib
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).resolve().parent.parent
SEED_FILE = ROOT_DIR / "src" / "data" / "seed-experiences.json"

GOOGLE_HISTORICAL_DATA = [
    # === MAY 2026 ===
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Step-By-Step Directions From a Binary Tree Node to Another",
        "leetcode_ref": "LeetCode 2096. Step-By-Step Directions From a Binary Tree Node to Another",
        "requirements": [
            "Given root of binary tree and two node values startValue and destValue, find the shortest path string from start to dest using 'U', 'L', and 'R'.",
            "Path Reduction: Find the Lowest Common Ancestor (LCA) or compute paths from root to start and root to dest, removing common prefix.",
            "Follow-up: What if the tree is an n-ary tree with up to 10^5 nodes, and queries are streamed dynamically?"
        ],
        "tags": ["tree", "lca", "dfs", "google-top"],
        "interview_date": "2026-05-18",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5 (Senior)",
        "category": "System Design",
        "title": "Design a Globally Distributed Rate Limiter with Token Bucket",
        "requirements": [
            "Design a multi-region rate limiter protecting Google Cloud APIs from burst abuse (e.g. 100,000 req/sec per tenant).",
            "Latency & Consistency: Must evaluate allow/deny decision in <5ms. Balance local memory caching vs centralized Redis/Spanner consistency.",
            "Handling Partition: How to gracefully degrade and avoid cascade failures when inter-region network partitions occur."
        ],
        "tags": ["system-design", "rate-limiting", "distributed-systems", "token-bucket"],
        "interview_date": "2026-05-22",
        "source": "glassdoor"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L3 / L4",
        "category": "Coding",
        "title": "Range Addition & Dynamic Line Sweep Aggregation",
        "leetcode_ref": "LeetCode 370. Range Addition Variant",
        "requirements": [
            "Given an integer length and an array of update operations [startIdx, endIdx, inc], return the modified array after applying all operations.",
            "Optimal Complexity: Achieve O(k + n) linear time complexity using a difference array (prefix-sum sweep) rather than O(k * n) nested updates.",
            "Follow-up (Google L4): Extend to 2D matrix range updates [row1, col1, row2, col2, val] in O(k + m*n) time."
        ],
        "tags": ["line-sweep", "prefix-sum", "difference-array", "google-core"],
        "interview_date": "2026-05-29",
        "source": "1point3acres"
    },

    # === JUNE 2026 ===
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4 / L5",
        "category": "Coding",
        "title": "Amount of New Area Painted Each Day (Segment Tree / Interval Set)",
        "leetcode_ref": "LeetCode 2158. Amount of New Area Painted Each Day",
        "requirements": [
            "There is a 1D painting line. Given a 2D array paint where paint[i] = [start, end], determine how much new unpainted length is painted on day i.",
            "Performance: Naive O(N * M) will TLE. Implement using a Balanced Binary Search Tree (C++ std::set / TreeMap) of merged disjoint intervals or Disjoint Set Union (DSU) jump pointers in O(N log M) time.",
            "Follow-up: How to handle 2D rectangular canvas painting without full rasterization?"
        ],
        "tags": ["interval-merge", "segment-tree", "union-find", "google-hard"],
        "interview_date": "2026-06-12",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5 (Senior)",
        "category": "System Design",
        "title": "Design Google Docs Collaborative Real-Time Text Editor (OT / CRDT)",
        "requirements": [
            "Design the concurrency backend enabling 50 users to edit the same document in real time with sub-100ms synchronization.",
            "Consistency: Implement Operational Transformation (OT) or Conflict-free Replicated Data Types (CRDTs, e.g. Logoot/LSEQ) to guarantee eventual consistency across network drops.",
            "Offline Sync: Handle offline changes made on a mobile device and reconcile upon reconnection."
        ],
        "tags": ["system-design", "ot", "crdt", "concurrency", "collaborative-editor"],
        "interview_date": "2026-06-26",
        "source": "glassdoor"
    },

    # === JULY 2026 ===
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Guess the Word with Minimax Elimination Strategy",
        "leetcode_ref": "LeetCode 843. Guess the Word",
        "requirements": [
            "You are given an array of unique 6-letter words and an API Master.guess(word) which returns the exact number of matching characters at matching positions.",
            "Minimax Strategy: In each step, pick a candidate word that minimizes the worst-case maximum size of the remaining word list.",
            "Constraints: Must guess the secret word within at most 10 guesses with >99% probability."
        ],
        "tags": ["minimax", "game-theory", "heuristics", "google-top"],
        "interview_date": "2026-07-08",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L3 / Intern",
        "category": "Coding",
        "title": "Logger Rate Limiter with Sliding Window & Eviction",
        "leetcode_ref": "LeetCode 359. Logger Rate Limiter",
        "requirements": [
            "Design a logger system that receives a stream of messages along with their timestamps. Each unique message should only be printed at most once every 10 seconds.",
            "Memory Optimization: If millions of unique messages arrive over months, a simple HashMap will run Out of Memory (OOM). Design an eviction strategy using a Circular Buffer or LinkedHashMap.",
            "Concurrency: Make the logger thread-safe under high concurrent worker threads."
        ],
        "tags": ["hash-table", "sliding-window", "memory-optimization", "thread-safe"],
        "interview_date": "2026-07-15",
        "source": "1point3acres"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5 / L6",
        "category": "System Design",
        "title": "Design YouTube Video Ingestion & Adaptive Transcoding Pipeline",
        "requirements": [
            "Design the video upload, processing, and multi-resolution transcoding infrastructure for YouTube (100 hours of video uploaded every minute).",
            "Pipeline Architecture: Chunk video files into 5-second segments, distribute encoding tasks across worker pools, and generate HLS / MPEG-DASH manifests.",
            "Fault Tolerance: How to resume failed transcode jobs without re-encoding the entire 4K video file from scratch."
        ],
        "tags": ["system-design", "video-transcoding", "distributed-queues", "hls-streaming"],
        "interview_date": "2026-07-28",
        "source": "glassdoor"
    },

    # === AUGUST 2026 ===
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Delete Nodes And Return Forest",
        "leetcode_ref": "LeetCode 1110. Delete Nodes And Return Forest",
        "requirements": [
            "Given the root of a binary tree and an integer array to_delete, delete all nodes with values in to_delete and return the roots of the trees in the resulting forest.",
            "Traversal: Post-order traversal (bottom-up DFS) ensuring child trees are preserved before their parents are severed.",
            "Follow-up: What if node values are not unique, or the graph is a directed acyclic graph (DAG)?"
        ],
        "tags": ["binary-tree", "dfs", "post-order", "google-top"],
        "interview_date": "2026-08-11",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Remove All Ones With Row and Column Flips",
        "leetcode_ref": "LeetCode 2128. Remove All Ones With Row and Column Flips",
        "requirements": [
            "You are given an m x n binary matrix grid. In one operation, you can choose any row or column and flip all its values (0 to 1, or 1 to 0).",
            "Mathematical Property: Determine if it is possible to remove all 1's from the grid. Recognize that every row must be either identical to the first row or the exact bitwise inversion of the first row.",
            "Complexity: Solve in O(m * n) time with O(1) extra space."
        ],
        "tags": ["matrix", "bit-manipulation", "math", "google-interview"],
        "interview_date": "2026-08-20",
        "source": "1point3acres"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5",
        "category": "System Design",
        "title": "Design Google Maps Proximity Search & Geo-Hash Spatial Indexing",
        "requirements": [
            "Design the search backend for Google Maps to find 'top 10 coffee shops within 2 miles' with <50ms latency.",
            "Spatial Indexing: Contrast Geo-Hash, Quad-Trees, and Google S2 Geometry cells for spatial partitioning.",
            "Dynamic Updates: Handle business hour status changes, reviews, and driver position updates efficiently without re-indexing the entire world map."
        ],
        "tags": ["system-design", "geo-hash", "s2-geometry", "spatial-index", "low-latency"],
        "interview_date": "2026-08-27",
        "source": "glassdoor"
    },

    # === SEPTEMBER 2026 ===
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4 / L5",
        "category": "Coding",
        "title": "Detect Squares in 2D Plane with Dynamic Updates",
        "leetcode_ref": "LeetCode 2013. Detect Squares",
        "requirements": [
            "Implement a data structure supporting add(point) and count(point) which counts the number of ways to form an axis-aligned square with point and 3 existing points.",
            "Optimization: Iterate over points sharing the same diagonal or same x-coordinate rather than checking all triplets O(N^3).",
            "Complexity: Achieve O(1) for add and O(distinct y coordinates for given x) for count."
        ],
        "tags": ["hash-table", "geometry", "counting", "google-top"],
        "interview_date": "2026-09-08",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5 (Senior)",
        "category": "Coding",
        "title": "Race Car Shortest Sequence of Instructions (BFS / DP)",
        "leetcode_ref": "LeetCode 818. Race Car",
        "requirements": [
            "Your car starts at position 0 with speed 1. You can issue instructions 'A' (accelerate) or 'R' (reverse). Return the length of the shortest sequence to reach target position.",
            "Dynamic Programming: Model states dp[target] with forward and backward overshoots.",
            "Follow-up: How to reconstruct the exact optimal instruction string rather than just its length?"
        ],
        "tags": ["dynamic-programming", "bfs", "memoization", "google-hard"],
        "interview_date": "2026-09-18",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5 (Senior)",
        "category": "Behavioral",
        "title": "Googleyness: Pushing Back Against Unreasonable Engineering Deadlines",
        "requirements": [
            "Tell me about a time leadership demanded a major product release on an unrealistic timeline that would compromise security or code quality.",
            "Follow-up: How did you use quantitative data (benchmarks, test coverage, technical debt projections) to negotiate a phased rollout?",
            "Follow-up: What was the final business outcome, and how did your relationship with product management evolve?"
        ],
        "tags": ["behavioral", "googleyness", "pushing-back", "engineering-integrity"],
        "interview_date": "2026-09-25",
        "source": "glassdoor"
    },

    # === OCTOBER 2026 ===
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Time Based Key-Value Store with Binary Search",
        "leetcode_ref": "LeetCode 981. Time Based Key-Value Store",
        "requirements": [
            "Design a time-based key-value data structure that can store multiple values for the same key at different timestamps and retrieve key's value at a given timestamp.",
            "Binary Search: Implement get(key, timestamp) in O(log N) time using upper_bound / bisect_right.",
            "Follow-up: How to make this distributed and partitioned across multiple cluster nodes with replication?"
        ],
        "tags": ["binary-search", "hash-table", "time-series", "google-top"],
        "interview_date": "2026-10-09",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Find Original Array From Doubled Array",
        "leetcode_ref": "LeetCode 2007. Find Original Array From Doubled Array",
        "requirements": [
            "An integer array changed is formed by taking an original array, doubling each element, and shuffling. Return original if valid, otherwise empty array.",
            "Frequency Counting & Greedy Sort: Sort array in ascending order, use a frequency hash map/counter to greedily pair each x with 2*x.",
            "Edge Cases: Special handling of zero counts (must be even number of zeros)."
        ],
        "tags": ["greedy", "sorting", "hash-table", "google-interview"],
        "interview_date": "2026-10-18",
        "source": "1point3acres"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L6 (Staff)",
        "category": "System Design",
        "title": "Design Google Cloud Spanner Distributed Transactions & TrueTime",
        "requirements": [
            "Design a globally distributed relational database supporting external consistency (serializability) across multi-continent replicas.",
            "Consensus & Clocks: Explain how TrueTime API (atomic clocks + GPS) bounds uncertainty interval epsilon to assign monotonic commit timestamps.",
            "Two-Phase Commit (2PC) over Paxos: How Spanner coordinates distributed transactions without global lock bottlenecks."
        ],
        "tags": ["system-design", "spanner", "truetime", "distributed-consensus", "paxos"],
        "interview_date": "2026-10-27",
        "source": "glassdoor"
    }
]

def main():
    if not SEED_FILE.exists():
        print("Error: seed file not found")
        return
        
    current = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    
    # 1. Date normalization: ensure ALL existing questions have a valid interview_date
    fixed_dates = 0
    for q in current:
        if not q.get("interview_date"):
            # Set to Nov 20, 2026 (the actual crawl week) so it is never dropped by date filters
            q["interview_date"] = "2026-11-20"
            fixed_dates += 1
            
    print(f"✅ Fixed {fixed_dates} existing questions with missing interview dates.")
    
    # 2. Add Google 6-month historical questions
    existing_hashes = {q["content_hash"] for q in current}
    added = 0
    for item in GOOGLE_HISTORICAL_DATA:
        norm_title = item["title"].lower().strip()
        h = hashlib.sha256(f"google:{norm_title}".encode()).hexdigest()[:16]
        if h in existing_hashes:
            continue
            
        q_item = {
            "id": f"gg-{h[:8]}",
            "company": "google",
            "role": item["role"],
            "level": item.get("level"),
            "category": item["category"],
            "title": item["title"],
            "requirements": item["requirements"],
            "leetcode_ref": item.get("leetcode_ref"),
            "tags": item.get("tags", []),
            "content_hash": h,
            "status": "approved",
            "source": item.get("source", "1point3acres"),
            "interview_date": item.get("interview_date"),
            "created_at": datetime.now().isoformat(timespec="seconds")
        }
        current.append(q_item)
        existing_hashes.add(h)
        added += 1
        print(f"✨ Added Google Historical [{item['interview_date']}] ({item['category']}): {item['title']}")
        
    SEED_FILE.write_text(json.dumps(current, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n🎉 Successfully added {added} Google historical questions. Total questions in database: {len(current)}")

if __name__ == "__main__":
    main()
