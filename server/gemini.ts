import { GoogleGenAI } from '@google/genai';
import { ScoredChunk } from './vectorIndex.js';

// --- Configuration ---
// gemini-3.5-flash-lite: 1500 req/day free tier (was gemini-2.0-flash-lite, now renamed)
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

// Ollama fallback (if someone has it locally)
const OLLAMA_BASE_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'gemma3:4b';

export interface StreamGenerationResult {
  fullText: string;
  ttftMs: number;
  totalGenMs: number;
  model: string;
  provider: 'gemini_flash' | 'ollama_local' | 'groq_cloud';
}

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

// Maps language code to full name for LLM instruction
export const LANG_NAMES: Record<string, string> = {
  'hi-IN': 'Hindi (हिन्दी)',
  'en-IN': 'English',
  'bn-IN': 'Bengali (বাংলা)',
  'ta-IN': 'Tamil (தமிழ்)',
  'te-IN': 'Telugu (తెలుగు)',
  'mr-IN': 'Marathi (मराठी)',
  'gu-IN': 'Gujarati (ગુજરાતી)',
  'kn-IN': 'Kannada (ಕನ್ನಡ)',
};

export const BASE_SYSTEM_INSTRUCTION = `You are a fast QA assistant. Answer the user's question using ONLY the provided Context Chunks. 
If the answer is not in the context, you must reply EXACTLY with: "Your question is wrongly answered."
Do NOT explain your reasoning. Do NOT output any thinking process. Give a direct answer in 1-2 short sentences.`;

/**
 * Builds the compact context-grounded prompt for the LLM
 */
export function buildRAGPrompt(query: string, chunks: ScoredChunk[]): string {
  const contextSections = chunks.map((c, i) => {
    const englishContext = c.metadata.query_en ? `\n[English Reference: ${c.metadata.query_en}]` : '';
    return `[Context Chunk #${i + 1} | Source: ${c.docTitle} | Relevance: ${(c.combinedScore * 100).toFixed(0)}%]${englishContext}\n${c.text}`;
  }).join("\n---\n\n");

  const noContext = !chunks || chunks.length === 0 || contextSections.trim() === '';
  const contextBlock = noContext
    ? `No matching passages found in the MSMARCO-XI knowledge base for this query.\n\nINSTRUCTION: Since no relevant passages were retrieved, you MUST exactly reply: "Your question is wrongly answered." DO NOT use your general knowledge.`
    : contextSections;

  return `### RETRIEVED CONTEXT CHUNKS:\n${contextBlock}\n\n### USER QUERY:\n${query}\n\n### YOUR GROUNDED ANSWER:`;
}

/**
 * Streams answer from Gemini Flash (primary LLM — reliable cloud TTFT ~80-150ms)
 * Measures TTFT and total generation time separately.
 */
async function streamGeminiFlashAnswer(
  query: string,
  chunks: ScoredChunk[],
  responseStyle: string,
  onChunk: (text: string) => void,
  responseLang = 'unknown',
  conversationHistory: ConversationTurn[] = []
): Promise<StreamGenerationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    throw new Error('GEMINI_API_KEY is not configured.');
  }

  const ai = new GoogleGenAI({ apiKey });

  // Build system instruction with language enforcement
  let systemInstruction = BASE_SYSTEM_INSTRUCTION;

  if (responseLang !== 'unknown' && LANG_NAMES[responseLang]) {
    // Strict language lock — user explicitly selected a language
    systemInstruction += `\n\n🔒 LANGUAGE LOCK (MANDATORY): You MUST respond ENTIRELY in ${LANG_NAMES[responseLang]}. This is a hard requirement — do NOT switch to any other language regardless of what language the user types in. Even if the query is in English, your response must be in ${LANG_NAMES[responseLang]} only.`;
  } else {
    // Auto-detect: match the language of the user's query
    systemInstruction += `\n\nCRITICAL LANGUAGE INSTRUCTION: You must strictly match the language of the USER'S QUERY. Ignore the language of the retrieved context chunks (which may be in Hindi or English). If the user asks in English, you MUST answer in English. If they ask in Hindi, answer in Hindi.`;
  }

  if (responseStyle === 'storytelling') {
    systemInstruction += `\n\nDeliver the answer in an engaging, storytelling format. Make it vivid and memorable while keeping facts accurate.`;
  } else {
    systemInstruction += `\n\nBe thorough yet concise. Use bullet points or short paragraphs. Aim for 100-300 words.`;
  }

  // Build Gemini multi-turn contents (conversation history + current RAG prompt)
  // Keep last 6 turns (3 Q&A pairs) to avoid context bloat while preserving thread
  const recentHistory = conversationHistory.slice(-6);
  const historyContents = recentHistory.map(turn => ({
    role: turn.role === 'assistant' ? 'model' : 'user' as 'user' | 'model',
    parts: [{ text: turn.content }],
  }));

  const ragPrompt = buildRAGPrompt(query, chunks);
  const contents = [
    ...historyContents,
    { role: 'user' as const, parts: [{ text: ragPrompt }] },
  ];

  const startTime = performance.now();
  let firstTokenTime: number | null = null;
  let accumulatedText = '';

  // Retry up to 3x on 429 quota errors with exponential backoff
  let lastError: any;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) {
      const waitMs = attempt * 12000; // 12s, 24s
      console.warn(`[LLM] Rate limited (429). Retry ${attempt}/2 after ${waitMs/1000}s...`);
      await new Promise(r => setTimeout(r, waitMs));
    }
    try {
      const stream = await ai.models.generateContentStream({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction,
          temperature: 0.4,
          maxOutputTokens: 1200,
          topP: 0.92,
        },
      });

      for await (const chunk of stream) {
        const chunkText = chunk.text ?? '';
        if (chunkText) {
          if (firstTokenTime === null) firstTokenTime = performance.now();
          accumulatedText += chunkText;
          onChunk(chunkText);
        }
      }
      break; // success — exit retry loop
    } catch (err: any) {
      lastError = err;
      const msg = JSON.stringify(err?.message || err);
      if (!msg.includes('429') && !msg.includes('RESOURCE_EXHAUSTED')) throw err;
      // 429 — try next iteration
    }
  }

  if (!accumulatedText && lastError) throw lastError;

  const endTime = performance.now();
  return {
    fullText: accumulatedText || "I don't have enough information in the provided context.",
    ttftMs: firstTokenTime !== null
      ? Number((firstTokenTime - startTime).toFixed(2))
      : Number((endTime - startTime).toFixed(2)),
    totalGenMs: Number((endTime - startTime).toFixed(2)),
    model: GEMINI_MODEL,
    provider: 'gemini_flash',
  };
}

/**
 * Fallback: Streams answer from local Ollama (Gemma 3 4B)
 * Only used if Gemini API key is missing.
 */
async function streamOllamaAnswer(
  query: string,
  chunks: ScoredChunk[],
  responseStyle: string,
  onChunk: (text: string) => void
): Promise<StreamGenerationResult> {
  const prompt = buildRAGPrompt(query, chunks);
  const startTime = performance.now();
  let firstTokenTime: number | null = null;
  let accumulatedText = '';

  let finalSysInstruction = BASE_SYSTEM_INSTRUCTION;
  if (responseStyle === 'storytelling') {
    finalSysInstruction += `\n\nUse engaging storytelling format while keeping facts accurate.`;
  } else {
    finalSysInstruction += `\n\nBe thorough yet concise. Use bullet points or short paragraphs.`;
  }

  const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [
        { role: 'system', content: finalSysInstruction },
        { role: 'user', content: prompt }
      ],
      stream: true,
      options: { temperature: 0.1, num_predict: 512, top_k: 20, top_p: 0.9 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama returned HTTP ${response.status}: ${await response.text()}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream from Ollama');
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    for (const line of text.split('\n').filter(l => l.trim())) {
      try {
        const parsed = JSON.parse(line);
        if (parsed.message?.content) {
          if (firstTokenTime === null) firstTokenTime = performance.now();
          accumulatedText += parsed.message.content;
          onChunk(parsed.message.content);
        }
      } catch { /* Skip malformed JSON */ }
    }
  }

  const endTime = performance.now();
  const ttftMs = firstTokenTime !== null
    ? Number((firstTokenTime - startTime).toFixed(2))
    : Number((endTime - startTime).toFixed(2));

  return {
    fullText: accumulatedText,
    ttftMs,
    totalGenMs: Number((endTime - startTime).toFixed(2)),
    model: OLLAMA_MODEL,
    provider: 'ollama_local',
  };
}

/**
 * Main exported function — streams a grounded answer.
 * Gemini Flash primary, Ollama local fallback.
 */
export async function streamGeminiAnswer(
  query: string,
  chunks: ScoredChunk[],
  responseStyle: string,
  onChunk: (text: string) => void,
  responseLang = 'unknown',
  conversationHistory: ConversationTurn[] = []
): Promise<StreamGenerationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  const hasGeminiKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '');

  if (hasGeminiKey) {
    try {
      return await streamGeminiFlashAnswer(query, chunks, responseStyle, onChunk, responseLang, conversationHistory);
    } catch (err: any) {
      console.error('[LLM] Gemini Flash error, falling back to Ollama:', err?.message);
    }
  }

  console.log('[LLM] No Gemini API key — attempting local Ollama fallback...');
  return await streamOllamaAnswer(query, chunks, responseStyle, onChunk);
}

/**
 * Warms up the LLM connection at server startup
 */
export async function warmupGeminiConnection(): Promise<void> {
  const apiKey = process.env.GEMINI_API_KEY;
  const hasGeminiKey = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY' && apiKey.trim() !== '');

  if (hasGeminiKey) {
    try {
      console.log(`[LLM] Warming up Gemini Flash (${GEMINI_MODEL})...`);
      const ai = new GoogleGenAI({ apiKey: apiKey! });
      await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: 'user', parts: [{ text: 'ping' }] }],
        config: { maxOutputTokens: 1 },
      });
      console.log(`[LLM] Gemini Flash warmup complete.`);
    } catch (err: any) {
      console.warn(`[LLM] Gemini Flash warmup failed: ${err?.message}`);
    }
    return;
  }

  // Ollama fallback warmup
  try {
    console.log(`[LLM] Warming up Ollama '${OLLAMA_MODEL}'...`);
    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [{ role: 'user', content: 'ping' }],
        stream: false,
        options: { num_predict: 1 },
      }),
    });
    if (response.ok) {
      console.log(`[LLM] Ollama warmup complete.`);
    } else {
      console.warn(`[LLM] Ollama warmup returned HTTP ${response.status}`);
    }
  } catch (err: any) {
    console.warn(`[LLM] Ollama unavailable: ${err?.message}. Run: ollama serve`);
  }
}
