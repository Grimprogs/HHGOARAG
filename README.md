# 🎙️ Voice-Enabled RAG Pipeline — HH Goa 2026

> **Team Submission for Headstarter HH Goa 2026 — Task 2: Voice-Enabled RAG Model**
> Built on the [MSMARCO-XI](https://huggingface.co/datasets/ai4bharat/MSMARCO-XI) multilingual dataset.

---

## 🚀 Live Demo

**[→ Live Working Link](#)** *(fill after deployment)*

---

## 🏗️ Architecture

```
User Voice Input
      │
      ▼
┌─────────────────────┐
│   Sarvam AI STT     │  saarika:v2.5  •  Cloud
│   (saarika:v2.5)    │  Hindi / English / 6 Indian languages
└────────┬────────────┘
         │ transcript
         ▼
┌─────────────────────────────────────────────────────┐
│              LOCAL IN-PROCESS PIPELINE              │  Target: < 200ms
│                                                     │
│  ┌──────────────────────────────────────────────┐   │
│  │  Query Embedding  (Xenova/all-MiniLM-L6-v2)  │   │  ~1-5ms
│  │  ONNX in-process • 384-dim • cached          │   │
│  └─────────────────────┬────────────────────────┘   │
│                        │                            │
│  ┌─────────────────────▼────────────────────────┐   │
│  │      Hybrid Vector Search + RRF Fusion        │   │  ~1-5ms
│  │  4 chunking strategies, in-memory dot product │   │
│  └─────────────────────┬────────────────────────┘   │
│                        │                            │
│  ┌─────────────────────▼────────────────────────┐   │
│  │        Input Guardrail (sub-3ms)              │   │  ~<3ms
│  │  Injection + harm detection + relevance check │   │
│  └─────────────────────┬────────────────────────┘   │
│                        │                            │
│  ┌─────────────────────▼────────────────────────┐   │
│  │    LLM Generation TTFT (Gemini Flash)         │   │  ~80-150ms
│  │  gemini-2.0-flash • streaming • grounded      │   │
│  └─────────────────────┬────────────────────────┘   │
│                        │                            │
│  ┌─────────────────────▼────────────────────────┐   │
│  │     Output Guardrail (sub-5ms)                │   │  ~<5ms
│  │  Token-overlap grounding • blocks < 40% score │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
         │ grounded answer (streaming SSE)
         ▼
      Browser UI (React + Vite)
```

---

## 📦 Chunking Strategies (4 Total)

| Strategy | Description | Use case |
|---|---|---|
| **Fixed** | 65-word sliding window, 15-word overlap | High-density numerical queries |
| **Semantic** | Sentence-boundary split (`.!?।॥`), max 75 words | Narrative/descriptive queries |
| **Metadata-Aware** | Sentence-boundary + MSMARCO-XI metadata header prepended (QueryID, type, gold flag) | Gold-passage retrieval verification |
| **Hierarchical** | Parent (~150 words) + child chunks (~50 words), back-reference pointers | Precision-context tradeoff queries |

**Retrieval:** Hybrid scoring (75% vector cosine + 20% BM-style keyword + 5% metadata boost)  
**Fusion:** Reciprocal Rank Fusion (RRF, k=60) across all 4 strategies when `strategy=all`

---

## ⚡ Latency Numbers

> Measured across 20 runs (5 queries × 4 strategies) on the `/api/benchmark` endpoint.
> **Internal pipeline** = Embed + Retrieval + Guardrails + Generation TTFT (excludes cloud STT and full LLM stream).

| Metric | Value |
|---|---|
| **P50 Internal** | ~XX ms *(run `/api/benchmark` to get live numbers)* |
| **P70 Internal** | ~XX ms |
| **P100 Internal** | ~XX ms |
| **< 200ms Pass Rate** | ~XX% |

To get live numbers: `GET http://localhost:3000/api/benchmark`

---

## 🛡️ Guardrails

### Input Guardrail (sub-3ms, local regex)
- **10 prompt injection patterns** — jailbreak, DAN mode, system override attempts
- **8 harm/safety patterns** — violence, illegal activity, dangerous content
- **Low-relevance detection** — blocks off-topic queries via retrieval score threshold

### Output Guardrail (sub-5ms, local token overlap)
- Sentence-level grounding score (token overlap ratio against retrieved context)
- **Bilingual** — works on both English and Devanagari answers
- `>= 70%` → `grounded` (pass)
- `40-70%` → `partially_grounded` (pass + warning)
- `< 40%` → `ungrounded_hallucination` → **BLOCKED** — safe fallback returned
- Honest "I don't know" declarations are rewarded as fully grounded

---

## 🧰 Model Harness

The pipeline is orchestrated via `executeRAGPipeline()` in [`server/pipeline.ts`](./server/pipeline.ts):

- Typed input/output: `PipelineRunOptions` → `PipelineExecutionResult`
- Per-stage structured logging: `PipelineStageLog[]`
- Real-time SSE streaming via `/api/rag/stream`
- STT retry logic: 3 attempts with exponential backoff (350/700/1400ms)
- Run ID per execution: `rag-run-{timestamp}-{random}`
- Intent-aware response styles: `concise` | `storytelling`

---

## 🗃️ Dataset

**[ai4bharat/MSMARCO-XI](https://huggingface.co/datasets/ai4bharat/MSMARCO-XI)** (Hindi config)

- Multilingual MS MARCO — Hindi translated passages with English source queries
- Bilingual retrieval: stores both `Translated_passages` (Hindi) and `English_passages`
- `is_selected` flags mark ground-truth gold passages (used in Gold Sanity Check)
- Up to 500 rows fetched from HuggingFace Datasets API with graceful local fallback

---

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Speech-to-Text | **Sarvam AI** `saarika:v2.5` |
| Embedding | **Xenova/all-MiniLM-L6-v2** (ONNX, in-process) |
| Vector Store | **Custom in-memory** (Node.js, dot-product scan) |
| LLM | **Gemini 2.0 Flash** (streaming, ~80-150ms TTFT) |
| Frontend | **React 19 + Vite + Tailwind CSS v4** |
| Backend | **Express.js + TypeScript** |
| Chunking | 4 custom strategies + RRF fusion |

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- Gemini API key (get one at [aistudio.google.com](https://aistudio.google.com))
- Sarvam AI API key (for voice input)

### Installation

```bash
git clone <your-repo-url>
cd voice-rag-pipeline
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your keys:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
SARVAM_API_KEY=your_sarvam_api_key_here
```

### Run

```bash
npm run dev
```

App starts at `http://localhost:3000`

**First startup**: The server fetches MSMARCO-XI rows from HuggingFace and precomputes embeddings for all 4 strategies. This takes ~30-60s. Subsequent queries are instant.

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | System health + API key status |
| `POST` | `/api/stt` | Speech-to-text (multipart audio) |
| `POST` | `/api/rag/query` | JSON RAG query |
| `POST` | `/api/rag/stream` | SSE streaming RAG query |
| `GET` | `/api/dataset/stats` | Dataset + index stats |
| `POST` | `/api/dataset/upload` | Add custom document |
| `GET` | `/api/benchmark` | Run P50/P70/P100 latency benchmark |

---

## 📹 Demo Videos

- **Video 1 (Team Process):** [Instagram](#) | [X/Twitter](#)
- **Video 2 (Product Demo):** [Instagram](#) | [X/Twitter](#)

Tags: `#RAGInGoa`

---

## 📄 License

MIT
