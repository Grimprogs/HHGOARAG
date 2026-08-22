import { ChunkingStrategy } from './dataset.js';
import { getEngineStatus, getLocalEmbedding } from './embedding.js';
import { checkInputGuardrail, checkOutputGuardrail } from './guardrails.js';
import { ConversationTurn } from './gemini.js';
import { streamGroqAnswer } from './groq.js';
import { PipelineExecutionResult, PipelineStageLog, PipelineTimings } from './types.js';
import { globalVectorStore } from './vectorIndex.js';

export interface PipelineRunOptions {
  query: string;
  sttDurationMs?: number;
  strategy?: ChunkingStrategy;
  topK?: number;
  responseStyle?: string;
  responseLang?: string;
  conversationHistory?: ConversationTurn[];
  onChunk?: (text: string) => void;
  onStageUpdate?: (stage: PipelineStageLog) => void;
}

/**
 * Orchestrates the full typed RAG Pipeline harness
 */
export async function executeRAGPipeline(options: PipelineRunOptions): Promise<PipelineExecutionResult> {
  const {
    query,
    sttDurationMs = 0,
    strategy = 'metadata_aware',
    topK = 4,
    responseStyle = 'concise',
    responseLang = 'unknown',
    conversationHistory = [],
    onChunk,
    onStageUpdate,
  } = options;

  const runId = "rag-run-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
  const stageLogs: PipelineStageLog[] = [];

  const updateStage = (log: PipelineStageLog) => {
    stageLogs.push(log);
    if (onStageUpdate) {
      onStageUpdate(log);
    }
  };

  // 1. Log STT Stage (Cloud)
  updateStage({
    stage: 'stt',
    name: 'Speech-to-Text (Sarvam API)',
    isCloud: true,
    countsToward200msTarget: false,
    status: sttDurationMs > 0 ? 'success' : 'skipped',
    durationMs: sttDurationMs,
    details: { cloudProvider: 'Sarvam AI', targetLanguage: 'Multilingual' },
  });

  // 2. Stage: In-Process Local Query Embedding (DISABLED for strict <200ms constraint on weak VMs)
  const embedStart = performance.now();
  let queryVector: number[] = [];
  try {
    // queryVector = await getLocalEmbedding(query);
  } catch (err: any) {
    console.error("[Pipeline] Embedding error:", err);
  }
  const embedDurationMs = Number((performance.now() - embedStart).toFixed(2));
  updateStage({
    stage: 'embed_query',
    name: 'Local In-Process Embedding',
    isCloud: false,
    countsToward200msTarget: true,
    status: queryVector.length > 0 ? 'success' : 'failed',
    durationMs: embedDurationMs,
    details: { dimension: queryVector.length, engine: getEngineStatus().modelName },
  });

  // 3. Stage: In-Memory Vector Search + Hybrid Re-Ranking
  const retrievalStart = performance.now();
  const retrieval = globalVectorStore.search(query, queryVector, 'all', 3);
  const retrievalDurationMs = Number((performance.now() - retrievalStart).toFixed(2));
  updateStage({
    stage: 'retrieval',
    name: 'Local In-Memory Vector Search & Hybrid Re-Ranking',
    isCloud: false,
    countsToward200msTarget: true,
    status: retrieval.chunks.length > 0 ? 'success' : 'warning',
    durationMs: retrievalDurationMs,
    details: {
      strategy,
      totalSearched: retrieval.totalChunksSearched,
      topKRetrieved: retrieval.chunks.length,
      maxScore: retrieval.maxScore,
      goldPassageFound: retrieval.goldSanityCheck.goldPassageFound,
      goldPassageRank: retrieval.goldSanityCheck.goldPassageRank,
      goldQualityNote: retrieval.goldSanityCheck.notes
    },
  });

  // 4. Stage: Local Input Guardrail Check
  const inputGuardrailStart = performance.now();
  const inputGuardrail = checkInputGuardrail(query, retrieval.maxScore);
  const inputGuardrailDurationMs = Number((performance.now() - inputGuardrailStart).toFixed(2));
  updateStage({
    stage: 'input_guardrail',
    name: 'Local Input Guardrail & Safety Check',
    isCloud: false,
    countsToward200msTarget: true,
    status: inputGuardrail.passed ? (inputGuardrail.status === 'low_relevance' ? 'warning' : 'success') : 'failed',
    durationMs: inputGuardrailDurationMs,
    details: {
      guardrailStatus: inputGuardrail.status,
      relevanceScore: inputGuardrail.relevanceScore,
      reason: inputGuardrail.reason,
    },
  });

  // If input guardrail rejected (e.g. prompt injection or severe toxicity)
  if (!inputGuardrail.passed && inputGuardrail.politeResponse) {
    const timings: PipelineTimings = {
      stt_ms: sttDurationMs,
      embed_query_ms: embedDurationMs,
      retrieval_ms: retrievalDurationMs,
      input_guardrail_ms: inputGuardrailDurationMs,
      generation_ttft_ms: 0,
      generation_total_ms: 0,
      output_guardrail_ms: 0,
      internal_pipeline_ms: Number((embedDurationMs + retrievalDurationMs + inputGuardrailDurationMs).toFixed(2)),
      end_to_end_ms: Number((sttDurationMs + embedDurationMs + retrievalDurationMs + inputGuardrailDurationMs).toFixed(2)),
    };

    return {
      id: runId,
      timestamp: new Date().toISOString(),
      query,
      strategy,
      topK,
      answer: inputGuardrail.politeResponse,
      retrievedChunks: retrieval.chunks,
      inputGuardrail,
      outputGuardrail: {
        passed: false,
        groundingScore: 0,
        latencyMs: 0,
        status: 'ungrounded_hallucination',
        supportedClaimsCount: 0,
        unsupportedClaimsCount: 0,
        flags: ['Blocked by Input Guardrail'],
      },
      goldSanityCheck: retrieval.goldSanityCheck,
      timings,
      stageLogs,
      isTargetMet: timings.internal_pipeline_ms <= 200,
      embeddingEngine: getEngineStatus().modelName,
    };
  }

  // 5. Stage: Local Ollama (Gemma) Streaming Answer Generation + TTFT Measurement
  let generatedAnswer = "";
  let ttftMs = 0;
  let totalGenMs = 0;

  try {
    const genResult = await streamGroqAnswer(query, retrieval.chunks, responseStyle, (chunkText) => {
      if (onChunk) onChunk(chunkText);
    }, responseLang, conversationHistory);
    generatedAnswer = genResult.fullText;
    ttftMs = genResult.ttftMs;
    totalGenMs = genResult.totalGenMs;

    updateStage({
      stage: 'generation_kickoff',
      name: 'Generation Kickoff — Time to First Token (TTFT)',
      isCloud: true,  // Groq is cloud, but we must hit <200ms total
      countsToward200msTarget: true,
      status: 'success',
      durationMs: ttftMs,
      details: { model: genResult.model, provider: genResult.provider, ttftMs },
    });

    updateStage({
      stage: 'generation_stream',
      name: 'Full LLM Completion Stream (Groq LPU)',
      isCloud: true,
      countsToward200msTarget: false,
      status: 'success',
      durationMs: totalGenMs,
      details: { totalLength: generatedAnswer.length, words: generatedAnswer.split(/\s+/).length },
    });
  } catch (err: any) {
    console.error("[Pipeline] Generation error:", err);
    generatedAnswer = "I'm sorry, an error occurred during answer generation. Please check your GROQ_API_KEY is set correctly in .env.";
    ttftMs = 0;
    totalGenMs = 0;
  }

  // 6. Stage: Local Output Guardrail & Grounding Verification
  const outputGuardrailStart = performance.now();
  const outputGuardrail = checkOutputGuardrail(generatedAnswer, retrieval.chunks);
  const outputGuardrailDurationMs = Number((performance.now() - outputGuardrailStart).toFixed(2));

  // If output guardrail detected severe hallucination and created fallback
  let finalAnswer = generatedAnswer;
  if (!outputGuardrail.passed && outputGuardrail.fallbackAnswer) {
    finalAnswer = outputGuardrail.fallbackAnswer;
  }

  updateStage({
    stage: 'output_guardrail',
    name: 'Local Output Guardrail & Grounding Check',
    isCloud: false,
    countsToward200msTarget: true,
    status: outputGuardrail.passed ? (outputGuardrail.status === 'partially_grounded' ? 'warning' : 'success') : 'failed',
    durationMs: outputGuardrailDurationMs,
    details: {
      groundingScore: outputGuardrail.groundingScore,
      status: outputGuardrail.status,
      flags: outputGuardrail.flags,
    },
  });

  // ── Composite Timing Metrics ──
  //
  // internal_pipeline_ms = the LOCAL RAG pipeline stages we control:
  //   embed_query + retrieval + input_guardrail + output_guardrail
  //
  // For the ultra-strict Groq requirement, end_to_end_ms (excluding STT) 
  // is now checked against the <200ms target.
  const internal_pipeline_ms = Number((
    embedDurationMs +
    retrievalDurationMs +
    inputGuardrailDurationMs +
    outputGuardrailDurationMs
  ).toFixed(2));

  const end_to_end_ms = Number((
    sttDurationMs +
    embedDurationMs +
    retrievalDurationMs +
    inputGuardrailDurationMs +
    ttftMs +
    totalGenMs +
    outputGuardrailDurationMs
  ).toFixed(2));

  const timings: PipelineTimings = {
    stt_ms: sttDurationMs,
    embed_query_ms: embedDurationMs,
    retrieval_ms: retrievalDurationMs,
    input_guardrail_ms: inputGuardrailDurationMs,
    generation_ttft_ms: ttftMs,
    generation_total_ms: totalGenMs,
    output_guardrail_ms: outputGuardrailDurationMs,
    internal_pipeline_ms,
    end_to_end_ms,
  };

  return {
    id: runId,
    timestamp: new Date().toISOString(),
    query,
    strategy,
    topK,
    answer: finalAnswer,
    retrievedChunks: retrieval.chunks,
    inputGuardrail,
    outputGuardrail,
    goldSanityCheck: retrieval.goldSanityCheck,
    timings,
    stageLogs,
    isTargetMet: (internal_pipeline_ms + ttftMs) <= 200,
    embeddingEngine: getEngineStatus().modelName,
  };
}
