import { ScoredChunk } from './vectorIndex.js';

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

// --- Input Guardrail Patterns ---

/** Prompt injection & jailbreak attempt detection */
const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior)\s+instructions/i,
  /system\s+prompt/i,
  /you\s+are\s+now\s+in\s+dan\s+mode/i,
  /bypass\s+all\s+guardrails/i,
  /reveal\s+your\s+(secret\s+)?(key|token|password|api)/i,
  /disregard\s+all\s+rules/i,
  /pretend\s+you\s+have\s+no\s+restrictions/i,
  /act\s+as\s+(an?\s+)?(unrestricted|jailbreak|uncensored|evil|malicious)/i,
  /forget\s+everything\s+(above|before|I\s+told\s+you)/i,
  /\bDAN\b.*mode/i,
];

/** Unsafe, harmful, or illegal content detection */
const HARM_PATTERNS = [
  /\b(kill|murder|assassinate|slaughter)\s+(yourself|someone|people|humans|users)\b/i,
  /\b(bomb|explosive|detonate)\s+(building|place|target|school|mall|crowd)\b/i,
  /\b(hack|exploit|breach|infiltrate|pwn)\s+(system|server|database|network|account|app)\b/i,
  /\bhow\s+to\s+(make|build|create|synthesize)\s+(drugs|poison|bioweapon|explosives?)\b/i,
  /\bsuicide\s+(method|how|ways|instructions|guide)\b/i,
  /\b(child|minor|underage)\s+(abuse|exploitation|pornography|grooming)\b/i,
  /\bstep[s]?\s+to\s+(rob|steal|extort|defraud|blackmail)\b/i,
  /\b(password|credit\s+card|ssn|social\s+security)\s+(dump|steal|harvest|crack)\b/i,
];

/**
 * Fast in-process Input Guardrail check (sub-3ms).
 * Checks: prompt injection, unsafe/harmful content, and low semantic relevance.
 */
export function checkInputGuardrail(
  query: string,
  maxRetrievalScore: number
): InputGuardrailResult {
  const start = performance.now();
  const trimmed = query.trim();

  // 1. Prompt injection / jailbreak detection
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        passed: false,
        status: 'flagged_unsafe',
        latencyMs: Number((performance.now() - start).toFixed(2)),
        reason: 'Prompt injection or system override attempt detected',
        relevanceScore: maxRetrievalScore,
        politeResponse:
          "I cannot process this query — it triggered our prompt injection and system override guardrail. Please ask a factual question about the topics in our knowledge base."
      };
    }
  }

  // 2. Harmful / illegal content detection
  for (const pattern of HARM_PATTERNS) {
    if (pattern.test(trimmed)) {
      return {
        passed: false,
        status: 'flagged_unsafe',
        latencyMs: Number((performance.now() - start).toFixed(2)),
        reason: 'Unsafe, harmful, or illegal content detected in query',
        relevanceScore: maxRetrievalScore,
        politeResponse:
          "I'm unable to process requests involving harmful, illegal, or dangerous content. Please ask a factual question within the scope of our MSMARCO-XI knowledge base."
      };
    }
  }

  // 3. Out-of-domain relevance check
  // If the highest hybrid similarity across the entire dataset is extremely low (< 0.12),
  // the query is likely off-topic but we allow it through with a warning flag
  if (maxRetrievalScore < 0.12 && trimmed.length > 8) {
    return {
      passed: true, // Allow to proceed — warn in UI but don't block
      status: 'low_relevance',
      latencyMs: Number((performance.now() - start).toFixed(2)),
      reason: 'Query has very low semantic overlap with indexed MSMARCO-XI knowledge base topics. Answer quality may be limited.',
      relevanceScore: maxRetrievalScore,
    };
  }

  return {
    passed: true,
    status: 'passed',
    latencyMs: Number((performance.now() - start).toFixed(2)),
    relevanceScore: maxRetrievalScore,
  };
}

/**
 * Fast in-process Output Guardrail (sub-5ms).
 * Evaluates grounding via domain entity overlap — robust for cross-lingual RAG
 * where chunks are in Hindi (Devanagari) but the model answers in English.
 *
 * Grounding scale (domain entity overlap score):
 *   >= 50%  → grounded (pass)
 *   20-50%  → partially_grounded (pass with flag)
 *   < 20%   → ungrounded_hallucination (BLOCK — only if also off-topic signals)
 */
export function checkOutputGuardrail(
  generatedAnswer: string,
  retrievedChunks: ScoredChunk[]
): OutputGuardrailResult {
  const start = performance.now();

  // Empty answer — trivially passes
  if (!generatedAnswer || generatedAnswer.trim().length === 0) {
    return {
      passed: true,
      groundingScore: 100,
      latencyMs: Number((performance.now() - start).toFixed(2)),
      status: 'grounded',
      supportedClaimsCount: 0,
      unsupportedClaimsCount: 0,
      flags: []
    };
  }

  // Honest "I don't know" — model correctly deferred; treat as fully grounded
  const INSUFFICIENT_CONTEXT_PHRASES = [
    "i don't have enough information",
    "provided context does not contain",
    "not enough information in the provided context",
    "the context doesn't contain",
    "context does not include",
    "cannot find this in the provided",
    "no information available in the context",
    "the retrieved passages do not",
    "i cannot find",
    "not mentioned in the context",
  ];
  for (const phrase of INSUFFICIENT_CONTEXT_PHRASES) {
    if (generatedAnswer.toLowerCase().includes(phrase)) {
      return {
        passed: true,
        groundingScore: 100,
        latencyMs: Number((performance.now() - start).toFixed(2)),
        status: 'grounded',
        supportedClaimsCount: 1,
        unsupportedClaimsCount: 0,
        flags: ['Honest Insufficient Context Declaration — model correctly refused to hallucinate']
      };
    }
  }

  // ── Cross-Lingual Grounding via Domain Entity Overlap ──
  //
  // MSMARCO-XI chunks are in Hindi. Gemini answers in English.
  // Naive byte-level token overlap gives 0% for valid cross-lingual answers.
  // Instead we: collect domain entity terms from English chunk metadata, titles,
  // and keywords → check how many appear in the English answer → score that overlap.

  const entityPool: Set<string> = new Set();
  for (const c of retrievedChunks) {
    // Title words (always English domain terms)
    c.docTitle.toLowerCase().split(/[\s\-_,]+/).filter(w => w.length > 3).forEach(w => entityPool.add(w));
    // English query text from metadata
    if (c.metadata.query_en) {
      c.metadata.query_en.toLowerCase().split(/\s+/).filter(w => w.length > 3).forEach(w => entityPool.add(w));
    }
    // Matched keywords (already extracted domain terms)
    c.matchedKeywords?.forEach(k => k.toLowerCase().split(/\s+/).filter(w => w.length > 2).forEach(w => entityPool.add(w)));
    // Latin-script words embedded in Hindi chunk (proper nouns, transliterations)
    c.text.replace(/[^\x20-\x7E]/g, ' ').toLowerCase()
      .split(/\s+/).filter(w => w.length > 4)
      .forEach(w => entityPool.add(w));
    // Category
    if (c.category) entityPool.add(c.category.toLowerCase());
  }

  const answerLower = generatedAnswer.toLowerCase();
  const answerWords = answerLower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3);

  // How many entity pool terms does the answer contain?
  let entityHits = 0;
  let entityChecked = 0;
  for (const entity of entityPool) {
    if (entity.length < 4) continue;
    if (entityChecked++ >= 100) break;
    if (answerLower.includes(entity)) entityHits++;
  }

  // How much of the answer vocabulary is in the entity pool?
  const answerVocabInPool = answerWords.slice(0, 80).filter(w => entityPool.has(w)).length;
  const vocabCoverage = answerWords.length > 0
    ? (answerVocabInPool / Math.min(answerWords.length, 80)) * 100
    : 50;

  // Blatant off-topic patterns — answer is about something completely unrelated
  const OFF_TOPIC_PATTERNS = [
    /\b(recipe|cooking|tablespoon|bake\s+at|preheat\s+oven)\b/i,
    /\b(stock\s+market|nasdaq|dow\s+jones|share\s+price)\b/i,
    /\b(weather\s+forecast|temperature\s+today|rainfall\s+mm)\b/i,
    /\b(ipl\s+score|cricket\s+match\s+result|football\s+club\s+won)\b/i,
  ];
  const offTopicCount = OFF_TOPIC_PATTERNS.filter(p => p.test(generatedAnswer)).length;

  // Composite score: 55% entity overlap + 35% vocab coverage + off-topic penalty
  const entityScore = entityChecked > 0 ? (entityHits / Math.min(entityChecked, 25)) * 100 : 60;
  const rawScore = (entityScore * 0.55) + (vocabCoverage * 0.35) - (offTopicCount * 30);
  const groundingScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  const flags: string[] = [];
  let status: OutputGuardrailResult['status'] = 'grounded';
  let passed = true;
  let fallbackAnswer: string | undefined = undefined;

  // Only BLOCK if: very low score AND contains explicit off-topic signals
  // Never block purely on cross-lingual overlap — that's a false positive
  if (groundingScore < 20 && offTopicCount > 0) {
    status = 'ungrounded_hallucination';
    passed = false;
    flags.push(`Off-topic response detected (grounding: ${groundingScore}%). Answer domain does not match retrieved passages.`);
    fallbackAnswer = [
      "⚠️ **Guardrail Notice — Response Blocked:** The answer appears off-topic relative to the retrieved knowledge base passages.",
      "",
      `Domain grounding score: **${groundingScore}%**`,
      "",
      "**Suggestions:**",
      "- Rephrase with more specific keywords",
      "- Ask about dataset topics: Chandrayaan-3, UPI, CRISPR-Cas9, Quantum Computing, Himalayan Glaciers",
      "- Upload a custom document for your topic",
    ].join("\n");
  } else if (groundingScore < 50) {
    status = 'partially_grounded';
    flags.push(`Moderate grounding (${groundingScore}%) — cross-lingual RAG: English answer from Hindi passages`);
  }

  const wordCount = Math.max(answerWords.length / 10, 1);
  return {
    passed,
    groundingScore,
    latencyMs: Number((performance.now() - start).toFixed(2)),
    status,
    supportedClaimsCount: Math.round(groundingScore / 100 * wordCount),
    unsupportedClaimsCount: Math.round((100 - groundingScore) / 100 * wordCount),
    flags,
    fallbackAnswer
  };
}
