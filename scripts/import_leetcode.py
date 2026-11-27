#!/usr/bin/env python3
"""
LeetCode Company-Wise High-Frequency Questions Ingestion Pipeline
Adds core high-frequency coding questions tagged for Google, Meta, Amazon, Apple, Nvidia, OpenAI.
"""

import os
import json
import hashlib
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).resolve().parent.parent
SEED_FILE = ROOT_DIR / "src" / "data" / "seed-experiences.json"

LEETCODE_DATA = [
    # --- GOOGLE CODING TOP ---
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4 / L5",
        "category": "Coding",
        "title": "Evaluate Division (Variable Equations)",
        "leetcode_ref": "LeetCode 399. Evaluate Division",
        "requirements": [
            "Given an array of variable pairs equations and an array of real values, evaluate queries requesting division between arbitrary variables.",
            "Graph Modeling: Construct a directed weighted graph where edge (A -> B) has weight val, and (B -> A) has weight 1.0/val.",
            "Follow-up: How to handle 10^5 dynamic updates with Union-Find (Disjoint Set with edge weights) rather than BFS/DFS query traversals?"
        ],
        "tags": ["graph", "bfs", "dfs", "union-find", "google-top"],
        "interview_date": "2026-11-20",
        "source": "leetcode"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "Coding",
        "title": "Minimum Cost to Make at Least One Valid Path in a Grid",
        "leetcode_ref": "LeetCode 1368. Minimum Cost to Make at Least One Valid Path in a Grid",
        "requirements": [
            "Given an m x n grid with arrow direction cells (right, left, down, up), find the minimum cost to modify arrows to travel from top-left (0,0) to bottom-right (m-1, n-1).",
            "Algorithm: Solve in O(m * n) time using 0-1 BFS with a double-ended queue (deque) instead of standard O(E log V) Dijkstra.",
            "Follow-up: What if cell modification cost varies depending on the angle turned (90-degree turn vs 180-degree reversal)?"
        ],
        "tags": ["0-1-bfs", "shortest-path", "matrix", "google-top"],
        "interview_date": "2026-11-24",
        "source": "leetcode"
    },

    # --- META CODING TOP ---
    {
        "company": "meta",
        "role": "Software Engineer",
        "level": "E4 / E5",
        "category": "Coding",
        "title": "Valid Word Abbreviation & Generalized Regex Matcher",
        "leetcode_ref": "LeetCode 408. Valid Word Abbreviation (Meta Core)",
        "requirements": [
            "A string can be abbreviated by replacing any number of non-adjacent substrings with their lengths. Determine if string matches abbr.",
            "Edge Cases: Reject leading zeros (e.g. '01' is invalid) and out-of-bound jumps.",
            "Follow-up (Meta E5): Extend the problem to match against an abbreviation pattern containing wildcard '*' representing arbitrary alphanumeric runs."
        ],
        "tags": ["two-pointers", "string-parsing", "meta-core", "high-frequency"],
        "interview_date": "2026-11-22",
        "source": "leetcode"
    },
    {
        "company": "meta",
        "role": "Software Engineer",
        "level": "E5",
        "category": "Coding",
        "title": "Lowest Common Ancestor of a Binary Tree with Parent Pointers",
        "leetcode_ref": "LeetCode 1650. Lowest Common Ancestor of a Binary Tree III",
        "requirements": [
            "Given two nodes p and q in a binary tree where each node has a pointer to its parent (Node.parent). Find their lowest common ancestor.",
            "Memory Optimization: Solve in O(1) auxiliary space without storing visited nodes in a hash set (reduce to Linked List Cycle Intersection).",
            "Follow-up: What if parent pointers form an arbitrary directed acyclic graph (DAG) rather than a strict binary tree?"
        ],
        "tags": ["binary-tree", "two-pointers", "lca", "meta-core"],
        "interview_date": "2026-11-19",
        "source": "leetcode"
    },

    # --- AMAZON CODING TOP ---
    {
        "company": "amazon",
        "role": "Software Engineer",
        "level": "SDE II",
        "category": "Coding",
        "title": "Analyze User Website Visit Pattern (3-Sequence)",
        "leetcode_ref": "LeetCode 1152. Analyze User Website Visit Pattern",
        "requirements": [
            "Given arrays of username, timestamp, and website, find the most visited 3-sequence pattern of websites (visited by the greatest number of distinct users).",
            "Sort timestamps first, group visits per user, and compute combination subsets of size 3.",
            "Tie-breaker: If there is more than one 3-sequence with the maximum score, return the lexicographically smallest."
        ],
        "tags": ["hash-table", "sorting", "combinations", "amazon-top"],
        "interview_date": "2026-11-21",
        "source": "leetcode"
    },
    {
        "company": "amazon",
        "role": "Software Engineer",
        "level": "SDE II",
        "category": "Coding",
        "title": "Sliding Window Maximum & Rate Counter",
        "leetcode_ref": "LeetCode 239. Sliding Window Maximum",
        "requirements": [
            "Given an array of integers nums and sliding window of size k, return the max value in each window position.",
            "Algorithm: Implement in O(n) linear time using a Monotonic Decreasing Deque.",
            "Follow-up: How to adapt this data structure for real-time streaming data where elements have variable expiration timestamps (TTL)?"
        ],
        "tags": ["monotonic-queue", "sliding-window", "amazon-top"],
        "interview_date": "2026-11-17",
        "source": "leetcode"
    },

    # --- NVIDIA CODING TOP ---
    {
        "company": "nvidia",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "Coding",
        "title": "Course Schedule & Layer Parallel Execution (Kahn's Algorithm)",
        "leetcode_ref": "LeetCode 210. Course Schedule II",
        "requirements": [
            "Given total courses and prerequisite dependencies, return a valid order of courses you should take to finish all courses.",
            "Implementation: Kahn's topological sort with in-degree array.",
            "Follow-up (Nvidia Architecture): Group tasks into parallel execution stages (breadth-first levels) so independent layers run concurrently across CUDA streams."
        ],
        "tags": ["topological-sort", "graph", "parallel-execution", "nvidia-top"],
        "interview_date": "2026-11-23",
        "source": "leetcode"
    },

    # --- OPENAI CODING TOP ---
    {
        "company": "openai",
        "role": "Software Engineer",
        "level": "L4 / L5",
        "category": "Coding",
        "title": "Trie Prefix Tree with Token Logprob Scoring",
        "leetcode_ref": "LeetCode 208. Implement Trie (Prefix Tree) 变体",
        "requirements": [
            "Implement a prefix tree storing token sequences and their associated log-probabilities.",
            "Methods: insert(tokens, logprob), search(tokens), and top_k_completions(prefix, k) returning the highest scoring paths.",
            "Optimization: Cache the top-k highest scoring descendant leaves at each intermediate node for O(prefix_len + k) retrieval."
        ],
        "tags": ["trie", "token-generation", "prefix-search", "openai-top"],
        "interview_date": "2026-11-25",
        "source": "leetcode"
    }
]

def main():
    if not SEED_FILE.exists():
        print("Error: seed file not found")
        return
        
    current = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    existing_hashes = {q["content_hash"] for q in current}
    
    added = 0
    for item in LEETCODE_DATA:
        norm_title = item["title"].lower().strip()
        h = hashlib.sha256(f"{item['company']}:{norm_title}".encode()).hexdigest()[:16]
        if h in existing_hashes:
            continue
            
        q_item = {
            "id": f"lc-{h[:8]}",
            "company": item["company"].lower(),
            "role": item["role"],
            "level": item.get("level"),
            "category": item["category"],
            "title": item["title"],
            "requirements": item["requirements"],
            "leetcode_ref": item.get("leetcode_ref"),
            "tags": item.get("tags", []),
            "content_hash": h,
            "status": "approved",
            "source": "leetcode",
            "interview_date": item.get("interview_date"),
            "created_at": datetime.now().isoformat(timespec="seconds")
        }
        current.append(q_item)
        existing_hashes.add(h)
        added += 1
        print(f"✨ Ingested from LeetCode: [{item['company'].upper()}] ({item.get('leetcode_ref', '')}) {item['title']}")
        
    SEED_FILE.write_text(json.dumps(current, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n✅ LeetCode ingestion complete! Added {added} questions. Total seed questions: {len(current)}")

if __name__ == "__main__":
    main()
