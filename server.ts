import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { initializeEmbeddingEngine, getEngineStatus } from './server/embedding.js';
import { globalVectorStore } from './server/vectorIndex.js';
import { transcribeAudioWithSarvam } from './server/stt.js';
import { executeRAGPipeline } from './server/pipeline.js';
import { ChunkingStrategy, DocumentSource } from './server/dataset.js';
import { warmupGeminiConnection } from './server/gemini.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB max
});

let initPromise: Promise<void> | null = null;

function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      console.log("[Server] Bootstrapping Voice RAG Pipeline backend...");
      await initializeEmbeddingEngine();
      await globalVectorStore.initializeIndex();
      // Pre-warm LLM connection in background
      warmupGeminiConnection().catch(() => {});
      console.log("[Server] Vector store and embedding engine ready.");
    })();
  }
  return initPromise;
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  // Start initialization immediately in background
  ensureInitialized();

  // Middleware to ensure indexing is ready before query endpoints
  const waitForInit = async (_req: Request, _res: Response, next: any) => {
    try {
      await ensureInitialized();
      next();
    } catch (err) {
      next(err);
    }
  };

  // --- API Endpoints ---

  // Health check
  app.get('/api/health', async (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      embeddingEngine: getEngineStatus(),
      vectorStore: globalVectorStore.getStats(),
      hasSarvamKey: Boolean(process.env.SARVAM_API_KEY && process.env.SARVAM_API_KEY !== 'MY_SARVAM_API_KEY'),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    });
  });

  // 1. Speech to Text Endpoint (Sarvam AI API)
  app.post('/api/stt', upload.single('audio'), async (req: Request, res: Response) => {
    try {
      const file = req.file;
      const language = (req.body.language || 'unknown') as string;

      if (!file) {
        return res.status(400).json({
          success: false,
          error: "No audio file received in multipart 'audio' field.",
          latencyMs: 0,
        });
      }

      console.log(`[STT] Received audio file: size=${file.size}B, mime=${file.mimetype}, lang=${language}`);
      const sttResult = await transcribeAudioWithSarvam(
        file.buffer,
        file.mimetype || 'audio/webm',
        file.originalname || 'voice_recording.webm',
        language
      );

      res.json(sttResult);
    } catch (err: any) {
      console.error("[STT Endpoint] Unexpected error:", err);
      res.status(500).json({
        success: false,
        transcript: "",
        latencyMs: 0,
        attempts: 1,
        error: err?.message || "Internal server error during speech transcription."
      });
    }
  });

  // 2. Full RAG Query Endpoint (JSON)
  app.post('/api/rag/query', waitForInit, async (req: Request, res: Response) => {
    try {
      const {
        query,
        strategy = 'metadata_aware',
        topK = 4,
        sttDurationMs = 0,
        responseStyle = 'concise'
      } = req.body;

      if (!query || typeof query !== 'string' || query.trim() === '') {
        return res.status(400).json({ error: "Missing or invalid 'query' parameter." });
      }

      console.log(`[RAG] Executing query: "${query}" (strategy=${strategy}, topK=${topK})`);
      const result = await executeRAGPipeline({
        query: query.trim(),
        strategy: strategy as ChunkingStrategy,
        topK: Number(topK) || 4,
        sttDurationMs: Number(sttDurationMs) || 0,
        responseStyle,
      });

      res.json(result);
    } catch (err: any) {
      console.error("[RAG Query] Error:", err);
      res.status(500).json({ error: err?.message || "RAG pipeline execution failure." });
    }
  });

  // 3. Streaming RAG Endpoint (Server-Sent Events)
  app.post('/api/rag/stream', waitForInit, async (req: Request, res: Response) => {
    const {
      query,
      strategy = 'metadata_aware',
      topK = 4,
      sttDurationMs = 0,
      responseStyle = 'concise',
      responseLang = 'unknown',
      conversationHistory = [],
    } = req.body;

    if (!query || typeof query !== 'string' || query.trim() === '') {
      return res.status(400).json({ error: "Missing or invalid 'query' parameter." });
    }

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const sendEvent = (event: string, data: any) => {
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    try {
      console.log(`[RAG Stream] Starting SSE query: "${query}" | lang=${responseLang} | history=${conversationHistory.length} turns`);
      sendEvent('start', { query, strategy, topK });

      const result = await executeRAGPipeline({
        query: query.trim(),
        strategy: strategy as ChunkingStrategy,
        topK: Number(topK) || 4,
        sttDurationMs: Number(sttDurationMs) || 0,
        responseStyle,
        responseLang,
        conversationHistory,
        onStageUpdate: (stage) => {
          sendEvent('stage_update', stage);
        },
        onChunk: (chunkText) => {
          sendEvent('token', { text: chunkText });
        }
      });

      sendEvent('complete', result);
      res.end();
    } catch (err: any) {
      console.error("[RAG Stream] Error:", err);
      sendEvent('error', { error: err?.message || "Streaming pipeline failure." });
      res.end();
    }
  });

  // 4. Dataset Stats & Information
  app.get('/api/dataset/stats', waitForInit, (req: Request, res: Response) => {
    const stats = globalVectorStore.getStats();
    const docs = globalVectorStore.getDocuments();
    res.json({
      ...stats,
      embeddingEngine: getEngineStatus(),
      documents: docs.map(d => ({
        id: d.id,
        title: d.title,
        category: d.category,
        url: d.url,
        wordCount: d.content.split(/\s+/).length,
        excerpt: d.content.substring(0, 140) + '...'
      })),
      sampleQueries: [
        {
          text: "What chemical elements did Chandrayaan-3 Pragyan rover discover on the Moon?",
          category: "Space Science & Technology",
          expectedDoc: "Chandrayaan-3 Lunar Mission"
        },
        {
          text: "How does UPI use 2-factor authentication to secure mobile payments?",
          category: "Digital Financial Technology",
          expectedDoc: "UPI Architecture"
        },
        {
          text: "What is the total power capacity of Bhadla Solar Park and how are panels cleaned?",
          category: "Renewable Energy",
          expectedDoc: "Bhadla Solar Park"
        },
        {
          text: "Explain how CRISPR-Cas9 single guide RNA and PAM sequence work together.",
          category: "Biotechnology & Medicine",
          expectedDoc: "CRISPR-Cas9 Gene Editing"
        },
        {
          text: "What temperature are superconducting qubits cooled to in dilution refrigerators?",
          category: "Quantum Physics & Computing",
          expectedDoc: "Quantum Computing"
        },
        {
          text: "How does Multi-Head Attention in Transformer neural networks compute Scaled Dot-Product Attention?",
          category: "Artificial Intelligence",
          expectedDoc: "Transformer Neural Networks"
        },
        {
          text: "What are the main withanolides in Ashwagandha and their pharmacological effects?",
          category: "Traditional Medicine",
          expectedDoc: "Ayurvedic Ashwagandha"
        },
        {
          text: "Why are Himalayan glaciers referred to as the Third Pole and what are GLOF risks?",
          category: "Climate Science",
          expectedDoc: "Himalayan Glacial Hydrology"
        }
      ]
    });
  });

  // 5. Ingest Custom Document
  app.post('/api/dataset/upload', async (req: Request, res: Response) => {
    try {
      const { title, content, category = "User Uploaded", language = "en", url = "" } = req.body;
      if (!title || !content) {
        return res.status(400).json({ error: "Both 'title' and 'content' are required." });
      }

      const newDoc: DocumentSource = {
        id: `user-doc-${Date.now()}`,
        query_id: `user-${Date.now()}`,
        query_type: "CUSTOM",
        is_selected: true,
        query_hi: "",
        query_en: title.trim(),
        answer_hi: "",
        answer_en: "",
        passage_index: 1,
        translated_passage: content.trim(),
        english_passage: content.trim(),
        title: title.trim(),
        content: content.trim(),
        category: category.trim(),
        language,
        url: url.trim() || "local://user-upload"
      };

      await globalVectorStore.addCustomDocument(newDoc);
      res.json({
        success: true,
        message: "Document indexed successfully into vector store.",
        docId: newDoc.id,
        newStats: globalVectorStore.getStats()
      });
    } catch (err: any) {
      console.error("[Dataset Upload] Error:", err);
      res.status(500).json({ error: err?.message || "Failed to ingest document." });
    }
  });

  // 6. Automated Benchmark Suite
  app.get('/api/benchmark', async (req: Request, res: Response) => {
    try {
      const benchmarkQueries = [
        "What chemical elements did Pragyan discover near the lunar south pole?",
        "How does UPI decouple bank account numbers using Virtual Payment Addresses?",
        "What robotic cleaning system is used at Bhadla Solar Park in Rajasthan?",
        "What is the PAM sequence required for SpCas9 endonuclease binding?",
        "What is the operating temperature of superconducting quantum processors?",
      ];

      const strategies: ChunkingStrategy[] = ['fixed', 'semantic', 'metadata_aware', 'hierarchical'];
      const results: any[] = [];

      for (const query of benchmarkQueries) {
        for (const strat of strategies) {
          const run = await executeRAGPipeline({
            query,
            strategy: strat,
            topK: 3,
            sttDurationMs: 0
          });

          results.push({
            query,
            strategy: strat,
            internal_pipeline_ms: run.timings.internal_pipeline_ms,
            embed_query_ms: run.timings.embed_query_ms,
            retrieval_ms: run.timings.retrieval_ms,
            ttft_ms: run.timings.generation_ttft_ms,
            guardrail_ms: run.timings.input_guardrail_ms + run.timings.output_guardrail_ms,
            groundingScore: run.outputGuardrail.groundingScore,
            isTargetMet: run.isTargetMet
          });
        }
      }

      const internalTimes = results.map(r => r.internal_pipeline_ms).sort((a, b) => a - b);
      const p50 = internalTimes[Math.floor(internalTimes.length * 0.5)] || 0;
      const p70 = internalTimes[Math.floor(internalTimes.length * 0.7)] || 0;
      const p100 = internalTimes[internalTimes.length - 1] || 0;
      const under200Count = results.filter(r => r.isTargetMet).length;
      const pctUnder200 = Number(((under200Count / results.length) * 100).toFixed(1));

      res.json({
        totalRuns: results.length,
        summary: {
          p50_internal_ms: p50,
          p70_internal_ms: p70,
          p100_internal_ms: p100,
          pct_under_200ms: pctUnder200,
        },
        runs: results
      });
    } catch (err: any) {
      console.error("[Benchmark] Error:", err);
      res.status(500).json({ error: err?.message || "Benchmark failed." });
    }
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Voice RAG Pipeline server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("[Server] Fatal bootstrap error:", err);
});
