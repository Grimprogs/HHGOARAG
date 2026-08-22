export type ChunkingStrategy = 'fixed' | 'semantic' | 'metadata_aware' | 'hierarchical';

export interface ChunkMetadata {
  chunkIndex: number;
  totalChunks: number;
  tokenCountApprox: number;
  charStart: number;
  charEnd: number;
  query_id?: string | number;
  query_type?: string;
  is_selected?: boolean;
  is_gold_passage?: boolean;
  passage_index?: number;
  query_hi?: string;
  query_en?: string;
  sectionHeading?: string;
  keywords: string[];
  sourceUrl?: string;
  isMetadataEnriched?: boolean;
}

export interface ScoredChunk {
  id: string;
  docId: string;
  docTitle: string;
  category: string;
  language: string;
  strategy: ChunkingStrategy;
  text: string;
  metadata: ChunkMetadata;
  vectorScore: number;
  keywordScore: number;
  metadataScore: number;
  combinedScore: number;
  matchedKeywords: string[];
  isGoldPassage?: boolean;
}

export interface GoldSanityCheckResult {
  goldPassageFound: boolean;
  goldPassageRank: number | null;
  goldPassagesInTopK: number;
  expectedQueryId?: string | number;
  expectedQueryType?: string;
  notes: string;
}

export interface InputGuardrailResult {
  passed: boolean;
  status: 'passed' | 'flagged_unsafe' | 'flagged_off_topic' | 'low_relevance';
  latencyMs: number;
  reason?: string;
  relevanceScore: number;
  politeResponse?: string;
}

export interface OutputGuardrailResult {
  passed: boolean;
  groundingScore: number; // 0 to 100
  latencyMs: number;
  status: 'grounded' | 'partially_grounded' | 'ungrounded_hallucination';
  supportedClaimsCount: number;
  unsupportedClaimsCount: number;
  flags: string[];
  fallbackAnswer?: string;
}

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
  stt_ms: number;                 // Cloud STT (Sarvam API)
  embed_query_ms: number;         // Local in-process embedding
  retrieval_ms: number;           // Local in-memory vector search
  input_guardrail_ms: number;     // Local safety & relevance
  generation_ttft_ms: number;     // Generation kickoff (TTFT)
  generation_total_ms: number;    // Total cloud LLM generation time
  output_guardrail_ms: number;    // Local grounding & fact verification
  internal_pipeline_ms: number;   // Target <= 200ms
  end_to_end_ms: number;          // Total time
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
  goldSanityCheck?: GoldSanityCheckResult;
  timings: PipelineTimings;
  stageLogs: PipelineStageLog[];
  isTargetMet: boolean;
  embeddingEngine: string;
}

export interface DatasetStats {
  isIndexed: boolean;
  indexingTimeMs: number;
  datasetSource?: string;
  totalRows?: number;
  totalPassages?: number;
  totalDocuments?: number;
  goldPassagesCount?: number;
  chunksByStrategy: {
    fixed: number;
    semantic: number;
    metadata_aware: number;
    hierarchical: number;
  };
  embeddingEngine: {
    initialized: boolean;
    modelName: string;
    dimension: number;
    type: string;
    initTimeMs: number;
    error?: string;
  };
  documents: {
    id: string;
    title: string;
    category: string;
    url: string;
    wordCount: number;
    excerpt: string;
    is_selected?: boolean;
  }[];
  sampleQueries: {
    text: string;
    category: string;
    expectedDoc: string;
  }[];
}
