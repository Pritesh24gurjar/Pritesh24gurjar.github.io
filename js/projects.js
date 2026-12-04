/**
 * Client-Ready Case Studies & Interactive Architecture Blueprints
 */
export const WORKBENCH_BLUEPRINTS = {
  "ai-agent": {
    id: "ai-agent",
    title: "Enterprise AI Agent & Hybrid RAG Pipeline",
    subtitle: "Click any architectural stage below to inspect routing rules, reliability guardrails, and production specs.",
    nodes: [
      {
        id: "ingress",
        x: 24,
        y: 80,
        w: 196,
        h: 96,
        tag: "01 · INGRESS",
        label: "Query & Context",
        sub: "REST · MCP · Auth",
        specs: {
          role: "API Gateway & Intent Classifier",
          latency: "< 45 ms routing overhead",
          resilience: "Token-bucket rate limiting, schema validation, PII redaction",
          stack: "FastAPI · Pydantic · Cloud Run · MCP"
        }
      },
      {
        id: "orchestrator",
        x: 268,
        y: 80,
        w: 212,
        h: 96,
        tag: "02 · ORCHESTRATION",
        label: "Agent Controller",
        sub: "Multi-Tool State Graph",
        highlight: true,
        specs: {
          role: "Deterministic State & Tool Orchestrator",
          latency: "Parallel async tool execution",
          resilience: "Exponential backoff, model fallback routing, strict step budgets",
          stack: "Python · Vertex AI / LLM SDKs · Eval Harness"
        }
      },
      {
        id: "vector",
        x: 536,
        y: 16,
        w: 214,
        h: 92,
        tag: "03A · SEMANTIC",
        label: "Hybrid Vector RAG",
        sub: "Dense + BM25 Rerank",
        specs: {
          role: "Hybrid Semantic & Extractive Retrieval",
          latency: "~85 ms top-k + cross-encoder",
          resilience: "Metadata access filters, chunk provenance tracking, citation IDs",
          stack: "Cloud Search · Vector DB · Embedding Pipelines"
        }
      },
      {
        id: "dag",
        x: 536,
        y: 148,
        w: 214,
        h: 92,
        tag: "03B · DETERMINISTIC",
        label: "SQL & Prerequisite DAG",
        sub: "88-Node Verified Graph",
        specs: {
          role: "Zero-Hallucination Structural Graph Engine",
          latency: "< 12 ms graph traversal",
          resilience: "Exact dependency verification before LLM response synthesis",
          stack: "Directed Acyclic Graph · PostgreSQL · Python"
        }
      },
      {
        id: "output",
        x: 806,
        y: 80,
        w: 200,
        h: 96,
        tag: "04 · EGRESS",
        label: "Grounded Output",
        sub: "Cited & Audited",
        accent: "emerald",
        specs: {
          role: "Citation Verifier & Analytics Sink",
          latency: "Streaming SSE + trace logging",
          resilience: "Automated grounding checks, golden-set regression evaluations",
          stack: "Structured JSON · OpenTelemetry · Dashboards"
        }
      }
    ],
    edges: [
      { from: "ingress", to: "orchestrator", path: "M 220 128 L 268 128" },
      { from: "orchestrator", to: "vector", path: "M 480 112 C 508 112, 508 62, 536 62" },
      { from: "orchestrator", to: "dag", path: "M 480 144 C 508 144, 508 194, 536 194" },
      { from: "vector", to: "output", path: "M 750 62 C 778 62, 778 112, 806 112" },
      { from: "dag", to: "output", path: "M 750 194 C 778 194, 778 144, 806 144" }
    ]
  },
  telemetry: {
    id: "telemetry",
    title: "Dual-Path Clinical Telemetry & Medallion Lakehouse",
    subtitle: "Click any stage to inspect how sub-second Kafka alerting runs independently of 10-minute Spark Medallion ETL.",
    nodes: [
      {
        id: "streams",
        x: 24,
        y: 80,
        w: 204,
        h: 96,
        tag: "01 · INGESTION",
        label: "IoT Vitals & Motion",
        sub: "HR · SpO2 · XYZ Stream",
        specs: {
          role: "High-Frequency Physiological Telemetry Producer",
          latency: "Continuous event emission",
          resilience: "Partitioned Kafka topics (raw_vitals, raw_movement), dead-letter handling",
          stack: "Apache Kafka · Python Producers · Docker"
        }
      },
      {
        id: "hotpath",
        x: 288,
        y: 16,
        w: 236,
        h: 92,
        tag: "02A · HOT PATH (< 1s)",
        label: "Clinical Alert Engine",
        sub: "Tachycardia · Hypoxia · Falls",
        highlight: true,
        specs: {
          role: "Sub-Second Clinical Anomaly Evaluator",
          latency: "< 250 ms threshold alert publish",
          resilience: "Isolated consumer group so batch ETL load never delays critical alerts",
          stack: "Kafka Consumer · SVM Fall Math · critical_alerts"
        }
      },
      {
        id: "warmpath",
        x: 288,
        y: 148,
        w: 236,
        h: 92,
        tag: "02B · WARM PATH (10m)",
        label: "Airflow Micro-Batch",
        sub: "JSONL → S3 → health_etl DAG",
        specs: {
          role: "Scheduled Ingestion & Orchestration Layer",
          latency: "10-minute JSONL micro-batches",
          resilience: "Idempotent Airflow retries, parameterized local & AWS S3 execution",
          stack: "Apache Airflow · AWS S3 · JSON Lines"
        }
      },
      {
        id: "spark",
        x: 580,
        y: 148,
        w: 196,
        h: 92,
        tag: "03 · MEDALLION ETL",
        label: "Spark Lakehouse",
        sub: "Bronze → Silver → Gold",
        specs: {
          role: "Distributed Schema & Clinical Feature Pipeline",
          latency: "Batch Parquet materialization",
          resilience: "Immutable Bronze audit logs, deduplicated Silver, Gold MEWS aggregations",
          stack: "Apache Spark · PySpark · Parquet"
        }
      },
      {
        id: "analytics",
        x: 822,
        y: 80,
        w: 184,
        h: 96,
        tag: "04 · CONSUMPTION",
        label: "Athena & Ops UI",
        sub: "MEWS & Live Alerts",
        accent: "emerald",
        specs: {
          role: "Clinical Dashboards & Serverless SQL Analytics",
          latency: "Real-time alerts + SQL queries",
          resilience: "Zero-server Athena querying over partitioned S3 Gold datasets",
          stack: "AWS Athena · S3 · Monitoring Dashboard"
        }
      }
    ],
    edges: [
      { from: "streams", to: "hotpath", path: "M 228 112 C 258 112, 258 62, 288 62" },
      { from: "streams", to: "warmpath", path: "M 228 144 C 258 144, 258 194, 288 194" },
      { from: "warmpath", to: "spark", path: "M 524 194 L 580 194" },
      { from: "hotpath", to: "analytics", path: "M 524 62 C 720 62, 740 112, 822 112" },
      { from: "spark", to: "analytics", path: "M 776 194 C 798 194, 798 144, 822 144" }
    ]
  }
};

export const CASE_STUDIES = [
  {
    id: "iot-clinical-telemetry",
    category: "Data Engineering",
    filters: ["Data Engineering", "IoT & Cloud"],
    metric: "Sub-second alerting + 3-tier Medallion ETL",
    title: "Real-Time IoT Clinical Telemetry & Alerting Platform",
    challenge:
      "Clinical teams need sub-second anomaly detection on high-frequency vitals and motion sensors while maintaining an auditable lakehouse for longitudinal MEWS scoring.",
    outcome:
      "Dual-path architecture pairing an Apache Kafka hot path (tachycardia, bradycardia, hypoxia, and fall alerting) with an Airflow + Spark Bronze/Silver/Gold Medallion ETL pipeline feeding AWS S3 and Athena.",
    techStack: ["Apache Kafka", "Apache Spark", "Apache Airflow", "AWS S3 / Athena", "Docker"],
    repoUrl: "https://github.com/Pritesh24gurjar/Real-Time-IoT-Patient-Monitoring-Pipeline",
    diagramKind: "dual-path",
    architecture: {
      problemStatement:
        "Continuous patient monitoring generates simultaneous physiological streams (HR, SpO2, Stress) and high-frequency XYZ accelerometer signals. Single-path batch systems miss urgent clinical deterioration, while stream-only pipelines lack clean historical lineage for Modified Early Warning Score (MEWS) analytics.",
      flowSteps: [
        { stage: "01. Ingestion", detail: "IoT telemetry streams publish JSON payloads to Kafka raw_vitals and raw_movement topics." },
        { stage: "02. Hot Path Alerting", detail: "Real-time alert engine evaluates clinical thresholds (HR > 130 or < 40, SpO2 < 90%, SVM > 25.0) and emits to critical_alerts." },
        { stage: "03. Warm Path Micro-Batch", detail: "10-minute JSONL micro-batches land in local storage or AWS S3 and trigger the Airflow health_etl_pipeline DAG." },
        { stage: "04. Medallion Lakehouse", detail: "Apache Spark transforms Bronze raw lineage into Silver deduplicated vitals + SVM features and Gold MEWS & fall analytics for Athena." }
      ],
      decisions: [
        "Separated sub-second clinical alerting from batch analytical transformations so heavy Spark jobs never add latency to urgent alerts.",
        "Modeled Bronze, Silver, and Gold layers to preserve immutable raw audit logs alongside query-ready clinical metrics.",
        "Containerized the full Kafka, Spark, and Airflow stack with Docker Compose and parameterized S3/local launchers."
      ],
      deliverables: [
        "Dual-path Kafka streaming alert engine and Spark Medallion ETL jobs",
        "Airflow DAG orchestration with S3 and local execution modes",
        "AWS EC2 bootstrap scripts, Docker Compose stack, and operational runbooks"
      ]
    }
  },
  {
    id: "enterprise-ai-routing",
    category: "AI & Agents",
    filters: ["AI & Agents"],
    metric: "88-node deterministic DAG + Hybrid RAG",
    title: "Enterprise AI Knowledge Routing & Curriculum Intelligence",
    challenge:
      "Large institutions struggle with fragmented knowledge bases, manual ticket triage, and slow curriculum-to-industry benchmarking across hundreds of interconnected courses.",
    outcome:
      "Multi-tool LLM agent combining hybrid semantic/extractive RAG, deterministic 88-node prerequisite DAG traversal, live web grounding, and automated executive analytics dashboards.",
    techStack: ["LLM Agents", "Hybrid RAG", "Deterministic DAG", "Cloud Search", "Python"],
    repoUrl: null,
    isAnonymized: true,
    diagramKind: "agent-rag",
    architecture: {
      problemStatement:
        "Pure vector RAG hallucinates on strict structural dependencies like prerequisite graphs and routing rules, while static rules engines fail on ambiguous natural-language inquiries from stakeholders and leadership.",
      flowSteps: [
        { stage: "01. Intent & Triage", detail: "Multi-node agent classifies incoming queries, applies rate-limit resilience, and selects structured or semantic tool paths." },
        { stage: "02. Hybrid Retrieval", detail: "Combines semantic vector search with extractive knowledge-base grounding and live web/labor-market context." },
        { stage: "03. Deterministic Graph Engine", detail: "Traverses an 88-node prerequisite DAG to validate exact dependency chains without LLM guesswork." },
        { stage: "04. Grounded Output & Analytics", detail: "Produces cited routing decisions, ticketing actions, and executive alignment dashboards." }
      ],
      decisions: [
        "Paired probabilistic LLM reasoning with deterministic graph traversal so structural dependencies remain 100% verifiable.",
        "Implemented automated backoff, rate-limit handling, and structured evaluation harnesses for predictable production reliability.",
        "Designed modular cloud connectors and MCP-compatible tool boundaries to keep institutional data isolated and governable."
      ],
      deliverables: [
        "Multi-tool intake, routing, and hybrid RAG agent architecture",
        "Deterministic prerequisite graph (DAG) validation module",
        "Executive analytics dashboard and automated evaluation suite"
      ]
    }
  },
  {
    id: "gnn-code-security",
    category: "ML & Security",
    filters: ["ML & Security"],
    metric: "5 GNN architectures benchmarked on BigVul",
    title: "Multi-Stage GNN for Automated Source-Code Vulnerability Detection",
    challenge:
      "Traditional static analysis produces high false-positive rates and struggles to classify subtle control-flow and data-flow weaknesses across large C/C++ codebases.",
    outcome:
      "PyTorch Geometric deep learning pipeline converting C/C++ functions into Inter Procedural Abstract Graphs (IPAGs) to classify Common Weakness Enumerations (CWEs) across BigVul.",
    techStack: ["PyTorch Geometric", "GGNN / GAT / GIN", "C/C++ IPAGs", "BigVul", "SLURM GPU"],
    repoUrl: "https://github.com/Pritesh24gurjar/multi-stage-GNN-code-security",
    diagramKind: "gnn-graph",
    architecture: {
      problemStatement:
        "Token-based sequence models lose long-range syntactic and control-flow relationships in C/C++ functions, making accurate multiclass CWE classification difficult at scale.",
      flowSteps: [
        { stage: "01. Graph Extraction", detail: "Parses C/C++ source functions into Inter Procedural Abstract Graphs (IPAGs) capturing syntax and control/data flow." },
        { stage: "02. Node Embedding", detail: "Encodes graph nodes and edge types into dense tensors formatted for PyTorch Geometric batching." },
        { stage: "03. GNN Benchmarking", detail: "Trains and benchmarks Gated Graph Neural Networks (GGNNs) against GCN, GAT, GraphSAGE, and GIN architectures." },
        { stage: "04. Multiclass CWE Evaluation", detail: "Evaluates macro/weighted F1 and per-CWE precision on the BigVul benchmark with reproducible SLURM GPU runs." }
      ],
      decisions: [
        "Selected IPAG representations to preserve structural vulnerability signatures across function boundaries.",
        "Benchmarked five GNN families under identical data splits and SLURM configurations for rigorous architectural comparison.",
        "Built deterministic training scripts and seed controls to guarantee reproducible GPU experiments."
      ],
      deliverables: [
        "End-to-end IPAG preprocessing and PyTorch Geometric dataset pipeline",
        "Multi-architecture GNN training and evaluation framework",
        "Reproducible SLURM GPU job scripts and BigVul benchmark results"
      ]
    }
  },
  {
    id: "sdxl-product-imagery",
    category: "AI & Agents",
    filters: ["AI & Agents", "ML & Security"],
    metric: "Automated SDXL studio catalog synthesis",
    title: "Brand-Consistent Generative Product Photography Pipeline",
    challenge:
      "Fashion e-commerce teams face high studio costs and slow turnaround times when producing cohesive product imagery across seasonal catalogs and lighting setups.",
    outcome:
      "Stable Diffusion XL (SDXL) generative pipeline automating studio-quality, brand-consistent product photography directly from structured brand descriptions.",
    techStack: ["Stable Diffusion XL", "PyTorch", "Diffusers", "Python", "Prompt Conditioning"],
    repoUrl: "https://github.com/Pritesh24gurjar/ecommerce-product-image-gen-sdxl",
    diagramKind: "diffusion",
    architecture: {
      problemStatement:
        "Off-the-shelf image generation produces inconsistent lighting, framing, and brand aesthetics across SKUs, limiting adoption in production e-commerce merchandising.",
      flowSteps: [
        { stage: "01. Brand Brief Parsing", detail: "Maps structured apparel attributes, lighting style, and backdrop constraints into repeatable prompt templates." },
        { stage: "02. SDXL Base Generation", detail: "Synthesizes high-resolution latent compositions using tuned guidance scales and negative conditioning." },
        { stage: "03. Refinement Pass", detail: "Enhances fabric texture, garment fidelity, and studio lighting coherence for storefront readiness." },
        { stage: "04. Catalog Export", detail: "Outputs batch-consistent product imagery ready for merchandising review and A/B testing." }
      ],
      decisions: [
        "Standardized prompt conditioning templates so visual style stays cohesive across diverse product categories.",
        "Structured the pipeline for repeatable batch inference rather than manual one-off prompt iteration."
      ],
      deliverables: [
        "Modular SDXL inference and prompt-conditioning pipeline",
        "Brand-consistency configuration templates",
        "Reproducible notebook and Python generation workflow"
      ]
    }
  },
  {
    id: "mqtt-falcon-iot",
    category: "IoT & Cloud",
    filters: ["IoT & Cloud"],
    metric: "Multi-broker SSL/TLS & WebSocket client",
    title: "Mqtt-Falcon: Cross-Platform Industrial IoT Control Suite",
    challenge:
      "Hardware and operations teams need a secure, unified control dashboard to monitor multiple MQTT brokers, inspect live payloads, and actuate field devices in real time.",
    outcome:
      "Cross-platform Flutter/Dart MQTT client dashboard supporting multi-broker profiles, SSL/TLS and WebSockets (WS/WSS), room and device controllers, and live telemetry logging.",
    techStack: ["Flutter", "Dart", "MQTT", "SSL/TLS", "WebSockets (WS/WSS)"],
    repoUrl: "https://github.com/Pritesh24gurjar/mqtt-client-dashboard-flutter",
    diagramKind: "mqtt-mesh",
    architecture: {
      problemStatement:
        "Managing heterogeneous IoT fleets often forces engineers to switch between raw CLI subscribers and brittle vendor portals without unified TLS/WebSocket support.",
      flowSteps: [
        { stage: "01. Broker Management", detail: "Configures multiple MQTT broker connections with TCP, SSL/TLS, and WS/WSS transport profiles." },
        { stage: "02. Topic Pub/Sub Engine", detail: "Maintains persistent reactive subscriptions with QoS controls and automatic reconnect handling." },
        { stage: "03. Room & Device UI", detail: "Maps topics to interactive switches, sliders, and sensor telemetry cards organized by room." },
        { stage: "04. Live Message Inspector", detail: "Streams timestamped payload logs for rapid field debugging and device verification." }
      ],
      decisions: [
        "Built with Flutter/Dart to ship one maintainable codebase across desktop and mobile operator devices.",
        "Implemented first-class SSL/TLS and WSS transport so operators can connect safely to cloud-hosted brokers."
      ],
      deliverables: [
        "Cross-platform Flutter MQTT dashboard application",
        "Multi-broker connection manager with SSL/TLS and WebSocket support",
        "Interactive device controllers and real-time message logger"
      ]
    }
  },
  {
    id: "ml-security-classification",
    category: "ML & Security",
    filters: ["ML & Security"],
    metric: "Up to 99.7% phishing URL classification accuracy",
    title: "Automated ML Security & Classification Systems",
    challenge:
      "Security and perception pipelines require fast, high-precision inference to block malicious URLs and recognize road signage under strict latency budgets.",
    outcome:
      "Supervised ML phishing URL detection classifier achieving up to 99.7% accuracy on labeled datasets, alongside real-time CNN and YOLOv4 computer vision models.",
    techStack: ["Scikit-Learn", "YOLOv4", "CNNs", "Python", "Feature Engineering"],
    repoUrl: "https://github.com/Pritesh24gurjar/phishing-url-detection-99-accuracy",
    diagramKind: "classifier",
    architecture: {
      problemStatement:
        "Rule-based blocklists lag behind newly registered phishing domains, while lightweight perception tasks need real-time bounding-box classification without heavy cloud latency.",
      flowSteps: [
        { stage: "01. Feature Extraction", detail: "Extracts lexical, structural, and domain-level signals from raw URLs for low-latency scoring." },
        { stage: "02. Model Benchmarking", detail: "Evaluates ensemble and tree-based classifiers to maximize precision/recall and minimize false alarms." },
        { stage: "03. Real-Time Vision Track", detail: "Trains YOLOv4 and CNN detectors on the German Traffic Sign benchmark for rapid frame-level classification." },
        { stage: "04. Inference Packaging", detail: "Exports lightweight prediction pipelines ready for API or edge integration." }
      ],
      decisions: [
        "Prioritized lexical and host-derived URL features so inference runs in milliseconds without slow third-party lookups.",
        "Validated models on held-out test sets to reach up to 99.7% accuracy on phishing URL detection."
      ],
      deliverables: [
        "Phishing URL feature extraction and 99.7%-accuracy classifier",
        "YOLOv4 and CNN traffic sign detection pipeline",
        "Evaluation metrics and reproducible training notebooks"
      ]
    }
  }
];
