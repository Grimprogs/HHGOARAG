import Groq from 'groq-sdk';
import { ScoredChunk } from './vectorIndex.js';
import { ConversationTurn, StreamGenerationResult, buildRAGPrompt, BASE_SYSTEM_INSTRUCTION, LANG_NAMES } from './gemini.js';

const GROQ_MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-safeguard-20b';

export async function streamGroqAnswer(
  query: string,
  chunks: ScoredChunk[],
  responseStyle: string,
  onChunk: (text: string) => void,
  responseLang = 'unknown',
  conversationHistory: ConversationTurn[] = []
): Promise<StreamGenerationResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'MY_GROQ_API_KEY' || apiKey.trim() === '') {
    throw new Error('GROQ_API_KEY is not configured in .env');
  }

  const groq = new Groq({ apiKey, maxRetries: 0 });

  let systemInstruction = BASE_SYSTEM_INSTRUCTION;
  if (responseLang !== 'unknown' && LANG_NAMES[responseLang]) {
    systemInstruction += `\n\n🔒 LANGUAGE LOCK (MANDATORY): You MUST respond ENTIRELY in ${LANG_NAMES[responseLang]}.`;
  } else {
    systemInstruction += `\n\nCRITICAL LANGUAGE INSTRUCTION: You must strictly match the language of the USER'S QUERY.`;
  }

  if (responseStyle === 'storytelling') {
    systemInstruction += `\n\nDeliver the answer in an engaging, storytelling format. Max 3 sentences.`;
  } else {
    systemInstruction += `\n\nCRITICAL SPEED CONSTRAINT: Give an extremely fast, direct answer in 1 or 2 short sentences. Do NOT use bullet points, bold text, or long explanations. Just give the answer immediately.`;
  }

  const recentHistory = conversationHistory.slice(-2); // Only keep last turn to save prefill latency
  const messages: any[] = [
    { role: 'system', content: systemInstruction },
    ...recentHistory.map(turn => ({
      role: turn.role,
      content: turn.content
    })),
    { role: 'user', content: buildRAGPrompt(query, chunks) }
  ];

  const startTime = performance.now();
  let firstTokenTime: number | null = null;
  let accumulatedText = '';

  const stream = await groq.chat.completions.create({
    messages,
    model: GROQ_MODEL,
    temperature: 0.2,
    max_tokens: 500,
    top_p: 0.9,
    stream: true,
  });

  for await (const chunk of stream) {
    const chunkText = chunk.choices[0]?.delta?.content || '';
    if (chunkText) {
      if (firstTokenTime === null) firstTokenTime = performance.now();
      accumulatedText += chunkText;
      onChunk(chunkText);
    }
  }

  const endTime = performance.now();
  return {
    fullText: accumulatedText || "I don't have enough information in the provided context.",
    ttftMs: firstTokenTime !== null
      ? Number((firstTokenTime - startTime).toFixed(2))
      : Number((endTime - startTime).toFixed(2)),
    totalGenMs: Number((endTime - startTime).toFixed(2)),
    model: GROQ_MODEL,
    provider: 'groq_cloud',
  };
}
