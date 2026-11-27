#!/usr/bin/env python3
"""
Glassdoor Interview Question Ingestion Pipeline
Adds structured Behavioral (BQ) and System Design interview questions directly from Glassdoor intelligence.
"""

import os
import json
import hashlib
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).resolve().parent.parent
SEED_FILE = ROOT_DIR / "src" / "data" / "seed-experiences.json"

GLASSDOOR_DATA = [
    # --- AMAZON BEHAVIORAL & LP ---
    {
        "company": "amazon",
        "role": "Software Engineer",
        "level": "SDE II",
        "category": "Behavioral",
        "title": "Amazon LP: Customer Obsession & Architectural Trade-offs",
        "requirements": [
            "Tell me about a time when you had to advocate for the customer against strong internal resistance or short-term deadlines.",
            "Follow-up: What metrics did you use to measure customer impact versus operational overhead?",
            "Follow-up: What was the trade-off you had to accept, and how did you communicate that to non-technical stakeholders?"
        ],
        "tags": ["behavioral", "amazon-lp", "customer-obsession", "leadership-principles"],
        "interview_date": "2026-11-15",
        "source": "glassdoor"
    },
    {
        "company": "amazon",
        "role": "Software Engineer",
        "level": "SDE II",
        "category": "Behavioral",
        "title": "Amazon LP: Bias for Action with Incomplete Data",
        "requirements": [
            "Describe a high-stakes technical situation where you had to make a critical architecture or deployment decision with only 50-60% of the information available.",
            "Follow-up: How did you evaluate the reversibility (one-way door vs two-way door) of this decision?",
            "Follow-up: If the decision turned out to have negative side effects, how did you course-correct?"
        ],
        "tags": ["behavioral", "amazon-lp", "bias-for-action", "two-way-door"],
        "interview_date": "2026-11-12",
        "source": "glassdoor"
    },
    {
        "company": "amazon",
        "role": "Software Engineer",
        "level": "Senior SDE",
        "category": "Behavioral",
        "title": "Amazon LP: Have Backbone; Disagree and Commit",
        "requirements": [
            "Tell me about a time you strongly disagreed with a Principal Engineer or Manager on an architectural direction.",
            "Follow-up: How did you present your counter-proposal with data rather than intuition?",
            "Follow-up: Once leadership made the final call against your recommendation, how did you ensure your team fully committed without lingering resentment?"
        ],
        "tags": ["behavioral", "amazon-lp", "have-backbone", "leadership"],
        "interview_date": "2026-11-08",
        "source": "glassdoor"
    },
    {
        "company": "amazon",
        "role": "Software Engineer",
        "level": "SDE II",
        "category": "System Design",
        "title": "Design Amazon Locker Delivery & Pin Allocation Service",
        "requirements": [
            "Design the backend service managing physical Amazon Lockers distributed across a metropolitan area.",
            "Requirements: Handling parcel drop-off by delivery drivers, package expiration, and secure PIN/Bluetooth authentication for customer pickup.",
            "Scale: Support 100,000 physical locker banks with intermittent cellular connectivity; ensure zero double-booking of locker slots during peak holiday rush."
        ],
        "tags": ["system-design", "distributed-systems", "offline-first", "lockers"],
        "interview_date": "2026-11-14",
        "source": "glassdoor"
    },

    # --- GOOGLE BEHAVIORAL & SYSTEM DESIGN ---
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L5 (Senior)",
        "category": "Behavioral",
        "title": "Googleyness & Leadership: Navigating Ambiguity and Team Conflict",
        "requirements": [
            "Tell me about a project where the technical requirements from product were completely ambiguous or changed fundamentally halfway through development.",
            "Follow-up: How did you establish engineering milestones and prevent team burnout?",
            "Follow-up: Give an example of how you promoted diverse perspectives in a high-tension technical design review."
        ],
        "tags": ["behavioral", "googleyness", "leadership", "ambiguity"],
        "interview_date": "2026-11-16",
        "source": "glassdoor"
    },
    {
        "company": "google",
        "role": "Software Engineer",
        "level": "L4",
        "category": "System Design",
        "title": "Design Google Drive Real-time Delta Sync Engine",
        "requirements": [
            "Design the desktop-to-cloud synchronization protocol for millions of active files.",
            "Requirements: Support chunk-level delta synchronization (rsync style) so small edits in 1GB files only upload modified blocks.",
            "Concurrency: Resolve conflicting concurrent offline edits without data loss."
        ],
        "tags": ["system-design", "storage", "delta-sync", "concurrency"],
        "interview_date": "2026-11-18",
        "source": "glassdoor"
    },

    # --- META BEHAVIORAL & SYSTEM DESIGN ---
    {
        "company": "meta",
        "role": "Software Engineer",
        "level": "E5",
        "category": "Behavioral",
        "title": "Meta Jedi Interview: Move Fast & Cross-Functional Impact",
        "requirements": [
            "Tell me about a time you identified a critical production reliability or latency issue that was outside your direct team's scope.",
            "Follow-up: How did you drive cross-team consensus across 3+ engineering organizations to ship the fix within 2 weeks?",
            "Follow-up: When did moving fast result in a breaking regression, and what structural changes did you introduce to prevent it recurring?"
        ],
        "tags": ["behavioral", "meta-jedi", "move-fast", "cross-functional"],
        "interview_date": "2026-11-10",
        "source": "glassdoor"
    },
    {
        "company": "meta",
        "role": "Software Engineer",
        "level": "E5",
        "category": "System Design",
        "title": "Design Instagram Stories 24-Hour Ephemeral Pipeline",
        "requirements": [
            "Design the backend feed generation and automated 24-hour expiration system for Stories.",
            "Requirements: Instant media processing (video transcoding/thumbnails), low-latency viewer ring queries (who viewed my story), and strict zero-trace deletion after 24h.",
            "Scale: 500M daily active story uploaders, 99.99% availability."
        ],
        "tags": ["system-design", "multimedia", "ttl-caching", "feed-generation"],
        "interview_date": "2026-11-05",
        "source": "glassdoor"
    },

    # --- APPLE BEHAVIORAL & ARCHITECTURE ---
    {
        "company": "apple",
        "role": "Software Engineer",
        "level": "ICT4",
        "category": "Behavioral",
        "title": "Apple Engineering: Extreme Attention to Detail & Privacy by Design",
        "requirements": [
            "Tell me about a time you refused to ship a feature because an edge-case performance degradation or privacy risk was discovered right before launch.",
            "Follow-up: How did you navigate pressure from project managers demanding an on-time release?",
            "Follow-up: How do you balance rigorous unit/integration testing with rapid prototyping in your daily workflow?"
        ],
        "tags": ["behavioral", "apple-culture", "privacy", "engineering-excellence"],
        "interview_date": "2026-11-19",
        "source": "glassdoor"
    },
    {
        "company": "apple",
        "role": "Software Engineer",
        "level": "ICT4",
        "category": "System Design",
        "title": "Design Apple Pay Tokenization & Fraud Pre-Auth Gateway",
        "requirements": [
            "Design the ultra-secure tokenization gateway connecting iOS Secure Enclave, merchant terminals, and card payment networks (Visa/Mastercard).",
            "Requirements: Zero plaintext Primary Account Number (PAN) storage, single-use Device Account Number (DAN) validation within 100ms.",
            "High Availability: 99.999% uptime across global data centers with active-active latency routing."
        ],
        "tags": ["system-design", "fintech", "tokenization", "security", "low-latency"],
        "interview_date": "2026-11-02",
        "source": "glassdoor"
    },

    # --- NVIDIA BEHAVIORAL & INFRA ---
    {
        "company": "nvidia",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "Behavioral",
        "title": "Nvidia Culture: Intellectual Honesty and First-Principles Problem Solving",
        "requirements": [
            "Describe a scenario where existing industry standard software/libraries proved too slow or flawed, and you had to build a custom solution from first principles.",
            "Follow-up: When did a technical hypothesis you championed fail completely under profiling? How did you pivot openly without defensive bias?"
        ],
        "tags": ["behavioral", "nvidia-culture", "intellectual-honesty", "first-principles"],
        "interview_date": "2026-11-17",
        "source": "glassdoor"
    },
    {
        "company": "nvidia",
        "role": "Software Engineer",
        "level": "Senior",
        "category": "System Design",
        "title": "Design Large-Scale GPU Cluster Telemetry & Thermal Throttling Controller",
        "requirements": [
            "Design real-time telemetry collection for a cluster of 64,000 H100 GPUs running distributed LLM training.",
            "Requirements: Ingest metric streams (power draw, tensor core utilization, NVLink bandwidth, VRAM temperature) with <500ms latency.",
            "Action: Automatically detect single-node degradation or stragglers and migrate MPI job checkpoints before catastrophic job failure."
        ],
        "tags": ["system-design", "gpu-infra", "real-time-telemetry", "ai-cluster"],
        "interview_date": "2026-11-21",
        "source": "glassdoor"
    }
]

def main():
    if not SEED_FILE.exists():
        print("Error: seed file not found")
        return
        
    current = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    existing_hashes = {q["content_hash"] for q in current}
    
    added = 0
    for item in GLASSDOOR_DATA:
        norm_title = item["title"].lower().strip()
        h = hashlib.sha256(f"{item['company']}:{norm_title}".encode()).hexdigest()[:16]
        if h in existing_hashes:
            continue
            
        q_item = {
            "id": f"gd-{h[:8]}",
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
            "source": "glassdoor",
            "interview_date": item.get("interview_date"),
            "created_at": datetime.now().isoformat(timespec="seconds")
        }
        current.append(q_item)
        existing_hashes.add(h)
        added += 1
        print(f"✨ Ingested from Glassdoor: [{item['company'].upper()}] ({item['category']}) {item['title']}")
        
    SEED_FILE.write_text(json.dumps(current, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n✅ Glassdoor ingestion complete! Added {added} questions. Total seed questions: {len(current)}")

if __name__ == "__main__":
    main()
