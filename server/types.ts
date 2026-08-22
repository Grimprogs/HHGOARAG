import { Chunk, ChunkingStrategy, DocumentSource } from './dataset.js';
import { ScoredChunk, GoldSanityCheckResult } from './vectorIndex.js';
import { InputGuardrailResult, OutputGuardrailResult } from './guardrails.js';

export interface PipelineStageLog {
  stage: 'stt' | 'embed_query' | 'retrieval' | 'input_guardrail' | 'generation_kickoff' | 'generation_stream' | 'output_guardrail';
  name: string;
  isCloud: boolean;
  countsToward200msTarget: boolean;
  status: 'pending' | 'running' | 'success' | 'warning' | 'failed' | 'skipped';
  durationMs: number;
  details?: any;
  error?: string;
}

export interface PipelineTimings {
  stt_ms: number;                 // Cloud STT (Sarvam API) - Excluded from 200ms target
  embed_query_ms: number;         // Local in-process embedding
  retrieval_ms: number;           // Local in-memory vector search + hybrid re-ranking
  input_guardrail_ms: number;     // Local safety & relevance check
  generation_ttft_ms: number;     // Generation kickoff (Time to First Token) - Counts toward internal target
  generation_total_ms: number;    // Total cloud LLM generation time - Excluded from 200ms target
  output_guardrail_ms: number;    // Local grounding & fact verification check
  internal_pipeline_ms: number;   // embed_query_ms + retrieval_ms + input_guardrail_ms + output_guardrail_ms (LOCAL stages only, <200ms target)
  end_to_end_ms: number;          // stt_ms + internal_pipeline_ms + generation_total_ms
}

export interface PipelineExecutionResult {
  id: string;
  timestamp: string;
  query: string;
  strategy: ChunkingStrategy;
  topK: number;
  answer: string;
  retrievedChunks: ScoredChunk[];
  inputGuardrail: InputGuardrailResult;
  outputGuardrail: OutputGuardrailResult;
  goldSanityCheck: GoldSanityCheckResult;
  timings: PipelineTimings;
  stageLogs: PipelineStageLog[];
  isTargetMet: boolean; // internal_pipeline_ms <= 200
  embeddingEngine: string;
}
