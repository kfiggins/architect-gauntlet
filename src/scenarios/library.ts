/**
 * Built-in scenario library for architecture training
 * 40 scenarios across 6 key themes
 */

import type { Scenario } from "../types/index.js";

export const SCENARIOS: Scenario[] = [
  // ============================================================
  // RELIABILITY (7 scenarios)
  // ============================================================
  {
    id: "R001",
    title: "Cascading Failure Prevention in Microservices",
    context:
      "Your e-commerce platform has 12 microservices. Recently, when the payment service went down, it took down the entire checkout flow, even though users could still browse. The system had no graceful degradation.",
    constraints: [
      "Can't do a full rewrite - need incremental improvements",
      "Payment processing SLA is 99.9%",
      "Must maintain current API contracts",
    ],
    deliverables: [
      "Circuit breaker implementation strategy",
      "Fallback behavior for each service dependency",
      "Health check and timeout configuration",
      "Monitoring plan to detect cascades early",
    ],
    timebox: "25 minutes",
    tags: ["reliability", "circuit-breakers", "microservices"],
  },
  {
    id: "R002",
    title: "Retry Strategy for Flaky Third-Party APIs",
    context:
      "You're integrating with a shipping provider API that fails ~5% of requests with 503 errors, but succeeds on retry. However, naive retries sometimes cause duplicate shipments. The API is rate-limited to 100 req/minute.",
    constraints: [
      "Must not create duplicate shipments",
      "Average API response time must stay under 2 seconds",
      "Can't exceed rate limit",
    ],
    deliverables: [
      "Retry algorithm (backoff strategy, max attempts)",
      "Idempotency mechanism to prevent duplicates",
      "Rate limiting strategy",
      "Error classification (retriable vs non-retriable)",
    ],
    timebox: "20 minutes",
    tags: ["reliability", "retries", "third-party-apis"],
  },
  {
    id: "R003",
    title: "Backpressure in Real-Time Analytics Pipeline",
    context:
      "Your analytics ingestion service receives user events at variable rates (500-10k/sec). During traffic spikes, the processing queue backs up, memory fills up, and the service OOMs. Downstream Postgres can handle ~2k writes/sec.",
    constraints: [
      "Can't lose events",
      "Must maintain ordering per user",
      "Processing latency target: p95 < 30 seconds",
    ],
    deliverables: [
      "Backpressure mechanism design",
      "Queue sizing and overflow behavior",
      "Load shedding strategy for extreme spikes",
      "SLIs to monitor pipeline health",
    ],
    timebox: "25 minutes",
    tags: ["reliability", "backpressure", "streaming"],
  },
  {
    id: "R004",
    title: "Graceful Degradation for Search Service",
    context:
      "Your product search service depends on Elasticsearch, Redis cache, and a recommendations ML model. When any component fails, the entire search page shows an error. Marketing wants search to always work, even if degraded.",
    constraints: [
      "Search page must load in <500ms even when degraded",
      "Can't cache entire catalog (50M products)",
      "ML model takes 200ms per request",
    ],
    deliverables: [
      "Degradation levels (what fails → what functionality remains)",
      "Fallback data sources and caching strategy",
      "Feature flag architecture for graceful degradation",
      "User communication strategy (how to show degraded state)",
    ],
    timebox: "25 minutes",
    tags: ["reliability", "graceful-degradation", "search"],
  },
  {
    id: "R005",
    title: "Timeout Configuration Across Service Mesh",
    context:
      "You have a chain of 5 services: API Gateway → Auth → UserProfile → Recommendations → DB. Total latency target is 500ms, but cascading timeouts cause confusing failures. One slow DB query locks up the whole chain.",
    constraints: [
      "End-to-end latency budget: 500ms (p95)",
      "Each service has different latency characteristics",
      "Must prevent resource exhaustion",
    ],
    deliverables: [
      "Timeout values for each service hop",
      "Timeout calculation methodology",
      "Deadline propagation strategy (how to pass remaining time budget)",
      "Circuit breaker integration with timeouts",
    ],
    timebox: "20 minutes",
    tags: ["reliability", "timeouts", "latency-budgets"],
  },
  {
    id: "R006",
    title: "Bulkhead Pattern for Multi-Tenant SaaS",
    context:
      "You run a multi-tenant SaaS where one large customer's data sync job (processing 10M records) is starving other tenants' requests. All tenants share the same worker pool of 50 workers.",
    constraints: [
      "Must maintain fairness across tenants",
      "Large customers pay more, expect better performance",
      "Can't provision dedicated infrastructure per tenant (cost)",
    ],
    deliverables: [
      "Resource isolation strategy (bulkhead design)",
      "Worker pool allocation per tenant tier",
      "Priority queue implementation",
      "Overload detection and throttling",
    ],
    timebox: "25 minutes",
    tags: ["reliability", "multi-tenancy", "resource-isolation"],
  },
  {
    id: "R007",
    title: "Poison Pill Handling in Message Queue",
    context:
      "Your job queue processes user-uploaded files. Occasionally, a corrupt file crashes the worker, which then retries infinitely, blocking the queue. 1 poison pill takes down the entire job processing system.",
    constraints: [
      "Can't lose jobs (even bad ones need to be logged)",
      "Queue must keep processing other jobs",
      "Workers are stateless containers",
    ],
    deliverables: [
      "Dead letter queue (DLQ) architecture",
      "Retry logic with max attempts",
      "Poison pill detection criteria",
      "Alerting and manual review workflow",
    ],
    timebox: "20 minutes",
    tags: ["reliability", "message-queues", "error-handling"],
  },

  // ============================================================
  // DISTRIBUTED SYSTEMS (7 scenarios)
  // ============================================================
  {
    id: "D001",
    title: "Idempotent Payment Processing",
    context:
      "Users sometimes double-click the 'Pay' button or retry after network errors. You've had incidents where customers were charged twice. Payments go through Stripe API, and you need to ensure exactly-once semantics.",
    constraints: [
      "Can't reject legitimate retries (bad UX)",
      "Must detect duplicates within 24 hours",
      "Stripe API calls are not free",
    ],
    deliverables: [
      "Idempotency key design",
      "Deduplication window and storage mechanism",
      "Race condition handling (concurrent retries)",
      "Failure recovery (if Stripe succeeds but DB write fails)",
    ],
    timebox: "25 minutes",
    tags: ["distributed-systems", "idempotency", "payments"],
  },
  {
    id: "D002",
    title: "Eventual Consistency in Inventory System",
    context:
      "Your warehouse inventory is managed across 5 regional databases. When an item sells out in one region, it sometimes still shows 'In Stock' on the website for 30-60 seconds. This causes customer frustration and overselling.",
    constraints: [
      "Can't use distributed transactions (latency and complexity)",
      "Inventory updates happen 1000s of times per minute",
      "Must never oversell physical inventory",
    ],
    deliverables: [
      "Consistency model choice and trade-offs",
      "Conflict resolution strategy",
      "Reservation system to prevent overselling",
      "User-facing behavior (how to show inventory during sync lag)",
    ],
    timebox: "25 minutes",
    tags: ["distributed-systems", "eventual-consistency", "inventory"],
  },
  {
    id: "D003",
    title: "Distributed Transaction for Order Fulfillment",
    context:
      "Order fulfillment involves 3 services: OrderService (creates order), InventoryService (reserves stock), PaymentService (charges card). If payment fails after inventory is reserved, you need to rollback. Classic distributed transaction problem.",
    constraints: [
      "Must maintain consistency across services",
      "Can't hold DB locks for payment API call (slow)",
      "Each service has independent DB",
    ],
    deliverables: [
      "Saga pattern implementation (choreography vs orchestration)",
      "Compensation logic for each step",
      "Failure scenario handling",
      "State machine for order lifecycle",
    ],
    timebox: "30 minutes",
    tags: ["distributed-systems", "saga-pattern", "transactions"],
  },
  {
    id: "D004",
    title: "Worker Queue for Asynchronous Processing",
    context:
      "You need to send order confirmation emails, generate PDFs, and sync to analytics. Doing this synchronously makes checkout take 5+ seconds. You want to offload to background workers, but need reliability guarantees.",
    constraints: [
      "Emails/PDFs must not be lost",
      "Users should see confirmation immediately (even if email delayed)",
      "Must handle worker crashes gracefully",
    ],
    deliverables: [
      "Queue technology choice (Redis, SQS, RabbitMQ, etc.)",
      "Job retry and dead letter queue strategy",
      "Worker scaling strategy",
      "Monitoring: how to detect stuck jobs",
    ],
    timebox: "25 minutes",
    tags: ["distributed-systems", "queues", "async-processing"],
  },
  {
    id: "D005",
    title: "Cache Invalidation Strategy",
    context:
      "You cache user profile data in Redis (30-second TTL). When a user updates their profile, they sometimes see stale data for 30 seconds. Marketing wants instant updates. You serve 50k req/sec from cache.",
    constraints: [
      "Can't remove cache (99% of requests hit cache)",
      "DB can't handle 50k req/sec",
      "Profile updates are rare (0.1% of requests)",
    ],
    deliverables: [
      "Cache invalidation strategy (write-through, write-behind, manual invalidation)",
      "Race condition handling (update while read in flight)",
      "Consistency guarantees",
      "Fallback if cache is down",
    ],
    timebox: "20 minutes",
    tags: ["distributed-systems", "caching", "invalidation"],
  },
  {
    id: "D006",
    title: "Leader Election for Scheduled Jobs",
    context:
      "You run a daily report generator that must run exactly once per day at midnight. You have 10 app servers for redundancy, but all 10 try to run the report, causing 10x DB load and duplicate reports.",
    constraints: [
      "Must guarantee exactly-once execution",
      "Must handle leader crashes (failover)",
      "Can't introduce new infrastructure (no ZooKeeper/etcd budget)",
    ],
    deliverables: [
      "Leader election mechanism (DB-based, Redis lease, etc.)",
      "Lease timeout and renewal strategy",
      "Split-brain prevention",
      "Monitoring and alerting for missed runs",
    ],
    timebox: "25 minutes",
    tags: ["distributed-systems", "leader-election", "scheduled-jobs"],
  },
  {
    id: "D007",
    title: "Event Sourcing for Audit Trail",
    context:
      "Compliance requires an immutable audit trail of all changes to customer data. Currently, you just UPDATE rows in Postgres, losing history. You need to rebuild current state from events while maintaining query performance.",
    constraints: [
      "Must never lose events",
      "Current-state queries must stay fast (can't scan all events)",
      "Must support retroactive querying ('what was the state on 2024-03-15?')",
    ],
    deliverables: [
      "Event store design (append-only log)",
      "Snapshot strategy for performance",
      "Event replay mechanism",
      "Schema evolution strategy (event versioning)",
    ],
    timebox: "30 minutes",
    tags: ["distributed-systems", "event-sourcing", "audit"],
  },

  // ============================================================
  // DATA MODELING (7 scenarios)
  // ============================================================
  {
    id: "DM001",
    title: "Multi-Tenant Data Isolation",
    context:
      "You're building a SaaS CRM. You need to store customer data for 5000 tenants. You're debating: (1) shared tables with tenant_id column, (2) separate schema per tenant, or (3) separate DB per tenant. Each has trade-offs.",
    constraints: [
      "Must prevent data leakage between tenants (security)",
      "Must support tenants from 10 users to 10,000 users",
      "Must allow per-tenant customization (custom fields)",
    ],
    deliverables: [
      "Multi-tenancy model choice with justification",
      "Data isolation enforcement mechanism",
      "Migration strategy as tenants grow",
      "Backup and restore strategy per tenant",
    ],
    timebox: "25 minutes",
    tags: ["data-modeling", "multi-tenancy", "saas"],
  },
  {
    id: "DM002",
    title: "Schema Migration Without Downtime",
    context:
      "You need to rename a column used_count → usage_count in a 50M row table. Your app is deployed across 20 servers. You can't take downtime. Direct ALTER TABLE locks the table for 10+ minutes.",
    constraints: [
      "Zero downtime required",
      "Must maintain consistency during migration",
      "Rollback plan required",
    ],
    deliverables: [
      "Step-by-step migration plan",
      "Dual-write strategy during migration",
      "Rollback procedure",
      "Validation that no data was lost",
    ],
    timebox: "25 minutes",
    tags: ["data-modeling", "migrations", "zero-downtime"],
  },
  {
    id: "DM003",
    title: "Denormalization for Analytics Queries",
    context:
      "Your analytics dashboard joins 6 tables to show revenue by product category over time. Query takes 45 seconds. Users expect <3 seconds. You have 500M orders. You're considering denormalization or materialized views.",
    constraints: [
      "Must refresh data at least every 5 minutes",
      "Can't bloat storage by >50%",
      "Must maintain data integrity (no stale aggregates)",
    ],
    deliverables: [
      "Denormalization strategy (materialized view, summary tables, etc.)",
      "Update strategy (real-time, batch, or CDC)",
      "Storage size estimates",
      "Trade-offs vs normalized schema",
    ],
    timebox: "25 minutes",
    tags: ["data-modeling", "denormalization", "analytics"],
  },
  {
    id: "DM004",
    title: "Time-Series Data Storage",
    context:
      "You're storing IoT sensor data: 10,000 devices sending metrics every 10 seconds. That's 86M rows/day. You need to query recent data fast (<100ms), but keep 2 years of history. Standard Postgres tables are too slow.",
    constraints: [
      "Must retain 2 years of data",
      "Recent queries (<7 days) must be <100ms",
      "Historical queries can be slower",
    ],
    deliverables: [
      "Storage technology choice (TimescaleDB, ClickHouse, Postgres partitions, etc.)",
      "Partitioning strategy (by time, device, etc.)",
      "Data retention and archival strategy",
      "Query optimization techniques",
    ],
    timebox: "25 minutes",
    tags: ["data-modeling", "time-series", "iot"],
  },
  {
    id: "DM005",
    title: "Polymorphic Association Design",
    context:
      "You need to allow comments on Posts, Photos, and Videos. You're considering (1) polymorphic association (commentable_id + commentable_type), (2) separate tables, or (3) a union table. Each has query and integrity trade-offs.",
    constraints: [
      "Must enforce foreign key integrity",
      "Must allow efficient querying of comments for any entity",
      "Must be extensible to new entity types",
    ],
    deliverables: [
      "Schema design with justification",
      "Query patterns (get all comments for a post, get all comments by user)",
      "Trade-offs of your choice",
      "Migration path if requirements change",
    ],
    timebox: "20 minutes",
    tags: ["data-modeling", "polymorphism", "schema-design"],
  },
  {
    id: "DM006",
    title: "Soft Deletes vs Hard Deletes",
    context:
      "Users can delete their posts. You're deciding between (1) hard delete (DELETE FROM posts), (2) soft delete (UPDATE posts SET deleted_at = NOW()), or (3) archive to separate table. GDPR requires 'right to be forgotten'.",
    constraints: [
      "Must comply with GDPR (hard delete on request)",
      "Must support 'undo delete' for 30 days",
      "Must not slow down queries with deleted rows",
    ],
    deliverables: [
      "Deletion strategy choice with trade-offs",
      "GDPR compliance mechanism",
      "Query pattern adjustments (WHERE deleted_at IS NULL)",
      "Cleanup/archival strategy for old soft-deleted rows",
    ],
    timebox: "20 minutes",
    tags: ["data-modeling", "soft-deletes", "gdpr"],
  },
  {
    id: "DM007",
    title: "JSON Column vs Separate Tables",
    context:
      "User profiles have dynamic custom fields (tags, preferences, metadata). You're deciding between (1) JSONB column, (2) EAV (Entity-Attribute-Value) tables, or (3) document DB. Each tenant has different custom fields.",
    constraints: [
      "Must allow querying on custom fields (e.g., 'find users with tag=premium')",
      "Must support schema evolution without migrations",
      "Must be performant for 10M users",
    ],
    deliverables: [
      "Schema design choice with justification",
      "Indexing strategy for JSONB or EAV",
      "Query examples and performance estimates",
      "Validation strategy for custom fields",
    ],
    timebox: "25 minutes",
    tags: ["data-modeling", "json", "schema-flexibility"],
  },

  // ============================================================
  // OBSERVABILITY (6 scenarios)
  // ============================================================
  {
    id: "O001",
    title: "Defining SLIs and SLOs for Checkout",
    context:
      "Your checkout service has no formal SLOs. Incidents happen, but there's no clear definition of 'the site is down'. You need to define SLIs (Service Level Indicators) and SLOs (Objectives) that balance reliability and cost.",
    constraints: [
      "Must align with business impact (revenue-affecting)",
      "Must be measurable from existing metrics",
      "Must account for different failure modes (latency, errors, availability)",
    ],
    deliverables: [
      "3-5 SLIs with measurement methodology",
      "SLO targets for each SLI (e.g., 99.9% of requests < 500ms)",
      "Error budget calculation",
      "Alerting thresholds based on SLO burn rate",
    ],
    timebox: "25 minutes",
    tags: ["observability", "sli-slo", "reliability"],
  },
  {
    id: "O002",
    title: "Distributed Tracing Implementation",
    context:
      "You have 12 microservices. When checkout is slow, you don't know which service is the bottleneck. You need distributed tracing to trace a request through all hops and identify latency sources.",
    constraints: [
      "Must not add >5ms latency overhead",
      "Must work across HTTP, gRPC, and message queues",
      "Must sample intelligently (can't trace 100% of traffic)",
    ],
    deliverables: [
      "Tracing system choice (Jaeger, OpenTelemetry, etc.)",
      "Trace context propagation strategy (headers, baggage)",
      "Sampling strategy (head-based vs tail-based)",
      "Trace analysis: how to identify critical path",
    ],
    timebox: "25 minutes",
    tags: ["observability", "distributed-tracing", "microservices"],
  },
  {
    id: "O003",
    title: "Structured Logging Strategy",
    context:
      "Your logs are unstructured strings from 50 different services. Debugging requires grepping gigabytes of logs. You want structured logs (JSON) that are queryable, but need to balance verbosity and cost.",
    constraints: [
      "Log storage costs $0.50/GB (currently spending $10k/month)",
      "Must support ad-hoc querying (filter by user_id, request_id, etc.)",
      "Must not impact application performance",
    ],
    deliverables: [
      "Structured logging schema (required fields, conventions)",
      "Log levels and when to use each (DEBUG, INFO, WARN, ERROR)",
      "Sampling/filtering strategy to reduce volume",
      "Log retention policy (how long to keep logs)",
    ],
    timebox: "20 minutes",
    tags: ["observability", "logging", "cost-optimization"],
  },
  {
    id: "O004",
    title: "Metrics and Dashboards for On-Call",
    context:
      "You're on-call for the API gateway. When paged at 3am, you need to quickly diagnose: is it a traffic spike? A downstream service? A DB issue? You need a diagnostic dashboard and key metrics.",
    constraints: [
      "Dashboard must load in <3 seconds (even during incidents)",
      "Must work when some systems are down",
      "Must be actionable (lead to next diagnostic step)",
    ],
    deliverables: [
      "Key metrics to track (RED: Rate, Errors, Duration or USE: Utilization, Saturation, Errors)",
      "Dashboard layout and drill-down flow",
      "Alerting thresholds for each metric",
      "Runbook: what to check first",
    ],
    timebox: "25 minutes",
    tags: ["observability", "metrics", "on-call"],
  },
  {
    id: "O005",
    title: "Alerting Strategy to Reduce Noise",
    context:
      "You get 50+ alerts per day, mostly false positives. Engineers ignore alerts. You need to redesign alerting to only alert on actionable, high-impact issues. Signal-to-noise ratio is critical.",
    constraints: [
      "Must catch real incidents (no false negatives)",
      "Must reduce alert volume by 80%",
      "Must route alerts to correct team/person",
    ],
    deliverables: [
      "Alerting philosophy (symptom-based vs cause-based)",
      "Alert severity levels and escalation policy",
      "Alert tuning: thresholds, windows, and deduplication",
      "Runbooks: what action to take for each alert",
    ],
    timebox: "25 minutes",
    tags: ["observability", "alerting", "on-call"],
  },
  {
    id: "O006",
    title: "Cost Monitoring for Cloud Infrastructure",
    context:
      "Your AWS bill jumped from $20k to $50k/month with no clear explanation. You need to track cost by service, team, and feature. You want to set budgets and get alerted before overruns.",
    constraints: [
      "Must attribute costs to teams/features",
      "Must detect cost anomalies within 24 hours",
      "Must project future costs based on trends",
    ],
    deliverables: [
      "Cost tagging strategy (tags for team, env, feature)",
      "Cost monitoring dashboard",
      "Budget thresholds and alerting",
      "Cost optimization opportunities to investigate",
    ],
    timebox: "20 minutes",
    tags: ["observability", "cost-monitoring", "finops"],
  },

  // ============================================================
  // COST & SCALING (6 scenarios)
  // ============================================================
  {
    id: "CS001",
    title: "Horizontal Scaling Strategy",
    context:
      "Your API server is a monolith running on 4 large EC2 instances (16 CPU each). Traffic is growing 20%/month. You need to decide: keep scaling vertically (bigger instances) or go horizontal (more small instances)?",
    constraints: [
      "Current instances cost $3k/month each",
      "Stateless application (easy to scale horizontally)",
      "Must handle 2x traffic growth in next 6 months",
    ],
    deliverables: [
      "Scaling strategy choice (horizontal vs vertical) with cost analysis",
      "Load balancing architecture",
      "Auto-scaling rules (when to add/remove instances)",
      "Session management (if stateful)",
    ],
    timebox: "25 minutes",
    tags: ["scaling", "horizontal-scaling", "cost-optimization"],
  },
  {
    id: "CS002",
    title: "Caching Layer for Hot Data",
    context:
      "Your product catalog API hits the DB for every request. 80% of requests are for the same 5% of products (Pareto principle). DB is maxed out at 10k req/sec. You need caching to reduce DB load.",
    constraints: [
      "Cache must stay consistent with DB (max 5-second staleness)",
      "Can't cache all 50M products (memory limit)",
      "Must handle cache stampede (everyone requests same item after expiry)",
    ],
    deliverables: [
      "Cache tier architecture (Redis, CDN, in-memory, etc.)",
      "Cache eviction policy (LRU, LFU, TTL)",
      "Cache warming strategy (preload hot items)",
      "Cache stampede prevention (locking, probabilistic expiry)",
    ],
    timebox: "25 minutes",
    tags: ["scaling", "caching", "performance"],
  },
  {
    id: "CS003",
    title: "Database Sharding Strategy",
    context:
      "Your Postgres DB has 500M user rows and is hitting write throughput limits (maxing out at 5k writes/sec). Reads are fine (cached). You need to shard the DB to scale writes, but sharding adds complexity.",
    constraints: [
      "Must support 50k writes/sec within 12 months",
      "Must maintain cross-shard queries for analytics",
      "Must avoid resharding frequently",
    ],
    deliverables: [
      "Sharding key choice (user_id, geo, etc.) with justification",
      "Shard allocation strategy (how many shards, shard split plan)",
      "Cross-shard query handling",
      "Data rebalancing strategy (when shards become uneven)",
    ],
    timebox: "30 minutes",
    tags: ["scaling", "sharding", "databases"],
  },
  {
    id: "CS004",
    title: "CDN Strategy for Global Performance",
    context:
      "Your SaaS app serves users globally. Latency for users in Australia is 800ms (server in US-East). You want to use a CDN for static assets and edge caching for API responses to reduce latency.",
    constraints: [
      "Target latency: <200ms globally",
      "Must invalidate cache within 60 seconds for updates",
      "Can't cache user-specific data at edge (privacy)",
    ],
    deliverables: [
      "CDN configuration (what to cache at edge, TTLs)",
      "Cache invalidation strategy (purge on update)",
      "Geo-routing for API servers (multi-region deployment)",
      "Cost analysis (CDN + multi-region vs single-region)",
    ],
    timebox: "25 minutes",
    tags: ["scaling", "cdn", "global-performance"],
  },
  {
    id: "CS005",
    title: "Read Replica Strategy for Read-Heavy Workload",
    context:
      "Your DB is 90% reads, 10% writes. Primary DB is maxed out. You want to add read replicas, but need to handle replication lag (replicas are 500ms-2s behind primary).",
    constraints: [
      "Most queries can tolerate 2-second staleness",
      "Some queries need real-time data (user's own profile)",
      "Must route queries correctly (primary vs replica)",
    ],
    deliverables: [
      "Read replica architecture (how many, regions)",
      "Query routing strategy (which queries go to primary vs replica)",
      "Replication lag monitoring",
      "Failover strategy if primary goes down",
    ],
    timebox: "20 minutes",
    tags: ["scaling", "read-replicas", "databases"],
  },
  {
    id: "CS006",
    title: "Cost Optimization: Reserved vs On-Demand Instances",
    context:
      "You run 50 EC2 instances 24/7 for your API servers (on-demand costs $30k/month). AWS offers 60% savings with 1-year or 3-year reserved instances, but you're worried about over-committing if traffic drops.",
    constraints: [
      "Traffic is growing but volatile (seasonal spikes)",
      "Must maintain same performance SLAs",
      "CFO wants 30% cost reduction",
    ],
    deliverables: [
      "Reserved instance purchasing strategy (how many, which types)",
      "Auto-scaling strategy for burst traffic (on-demand supplement)",
      "Cost analysis: savings vs flexibility trade-off",
      "Risk mitigation if reserved capacity goes unused",
    ],
    timebox: "20 minutes",
    tags: ["cost-optimization", "cloud", "reserved-instances"],
  },

  // ============================================================
  // AI AGENT ORCHESTRATION (7 scenarios)
  // ============================================================
  {
    id: "AI001",
    title: "Multi-Agent Code Generation Pipeline",
    context:
      "You're building a system where one AI agent writes code, another reviews it, and a third writes tests. You need to orchestrate these agents, validate outputs, and handle cases where agents disagree or produce invalid code.",
    constraints: [
      "Agents are non-deterministic (same input → different output)",
      "Must have validation gates between agents",
      "Budget: max 3 retries per agent",
    ],
    deliverables: [
      "Agent pipeline architecture (sequential, parallel, or cyclical)",
      "Validation contracts (what each agent must produce)",
      "Error recovery strategy (what if agent produces invalid output)",
      "Human-in-the-loop escalation points",
    ],
    timebox: "30 minutes",
    tags: ["ai-agents", "orchestration", "code-generation"],
  },
  {
    id: "AI002",
    title: "Guardrails for Customer-Facing AI Agent",
    context:
      "You're deploying a customer support AI agent. You need guardrails to prevent it from making promises you can't keep (e.g., refunds, account deletions) or leaking sensitive data.",
    constraints: [
      "Must handle 10k conversations/day",
      "Must never expose PII or internal data",
      "Must escalate to human for refund requests >$100",
    ],
    deliverables: [
      "Input/output validation rules",
      "PII detection and redaction strategy",
      "Action approval workflow (which actions need human approval)",
      "Monitoring: how to detect guardrail violations",
    ],
    timebox: "25 minutes",
    tags: ["ai-agents", "guardrails", "customer-support"],
  },
  {
    id: "AI003",
    title: "Agent Context Management for Long Conversations",
    context:
      "Your AI agent helps users debug code over multi-turn conversations (10-50 messages). Context window is limited to 8k tokens. You need to decide what context to keep, what to summarize, and what to discard.",
    constraints: [
      "Must maintain conversation coherence",
      "Must fit within 8k token limit",
      "Must preserve critical information (error messages, user intent)",
    ],
    deliverables: [
      "Context windowing strategy (sliding window, summarization, etc.)",
      "Priority ranking (what to keep when over limit)",
      "Re-ranking strategy (pull in relevant past context)",
      "Edge case handling (very long code snippets)",
    ],
    timebox: "25 minutes",
    tags: ["ai-agents", "context-management", "llm"],
  },
  {
    id: "AI004",
    title: "Validation Framework for AI-Generated SQL",
    context:
      "You have an AI agent that generates SQL queries from natural language. You need validation to prevent: (1) destructive queries (DELETE, DROP), (2) expensive queries (full table scans), (3) SQL injection.",
    constraints: [
      "Must validate before executing query",
      "Must support complex analytical queries (JOINs, aggregations)",
      "Must reject queries that would take >10 seconds",
    ],
    deliverables: [
      "SQL validation rules (whitelist vs blacklist approach)",
      "Query cost estimation (EXPLAIN ANALYZE)",
      "Sandbox environment for testing queries",
      "Escape hatch for human review of complex queries",
    ],
    timebox: "25 minutes",
    tags: ["ai-agents", "validation", "sql-generation"],
  },
  {
    id: "AI005",
    title: "Error Recovery for AI Agent Failures",
    context:
      "Your AI agent automates cloud infrastructure provisioning. When it fails mid-task (e.g., network error, invalid API response), it leaves resources in inconsistent state. You need idempotent operations and rollback.",
    constraints: [
      "Must be idempotent (re-running should be safe)",
      "Must rollback on failure (no partial state)",
      "Must log detailed error context for debugging",
    ],
    deliverables: [
      "Idempotency strategy (how to make operations repeatable)",
      "Rollback/compensation logic for each operation",
      "State checkpointing (save progress, resume on retry)",
      "Observability: how to debug failed agent runs",
    ],
    timebox: "30 minutes",
    tags: ["ai-agents", "error-recovery", "idempotency"],
  },
  {
    id: "AI006",
    title: "Prompt Engineering for Consistent Outputs",
    context:
      "Your AI agent generates JSON configs for deployment. You need highly structured output, but the agent sometimes returns malformed JSON or omits required fields. You need prompt engineering + validation.",
    constraints: [
      "Must produce valid JSON 99%+ of the time",
      "Must include all required fields (schema validation)",
      "Must handle model hallucinations (inventing field values)",
    ],
    deliverables: [
      "Prompt template with examples (few-shot learning)",
      "JSON schema and validation logic",
      "Retry strategy for invalid outputs",
      "Fallback to default values for optional fields",
    ],
    timebox: "25 minutes",
    tags: ["ai-agents", "prompt-engineering", "output-validation"],
  },
  {
    id: "AI007",
    title: "Agent Handoff in Multi-Stage Workflow",
    context:
      "You have 3 specialized agents: (1) Agent A analyzes user request, (2) Agent B generates code, (3) Agent C tests code. You need a clean handoff protocol so Agent B gets exactly what it needs from Agent A.",
    constraints: [
      "Must define explicit contracts between agents",
      "Must handle cases where Agent A's output is ambiguous",
      "Must allow agents to request clarification (back-channel)",
    ],
    deliverables: [
      "Agent contract definitions (input/output schemas)",
      "Handoff protocol (how data flows between agents)",
      "Clarification protocol (how Agent B asks Agent A for more info)",
      "Observability: how to trace data flow through pipeline",
    ],
    timebox: "30 minutes",
    tags: ["ai-agents", "orchestration", "contracts"],
  },
];
