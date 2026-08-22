import React, { useState } from 'react';
import { Sparkles, Mic, Zap, ShieldCheck, Database, HelpCircle, ChevronDown, ChevronUp, Bot, ArrowRight, CheckCircle2 } from 'lucide-react';

interface ChatbotExplainerProps {
  onSelectPrompt: (prompt: string) => void;
}

export const ChatbotExplainer: React.FC<ChatbotExplainerProps> = ({ onSelectPrompt }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const keyFeatures = [
    {
      title: "1. Multilingual Voice Input",
      desc: "Powered by Sarvam AI STT (saarika:v2.5) for high-accuracy Hindi, English, and Indian language speech capture.",
      icon: Mic,
      tag: "Sarvam Cloud STT"
    },
    {
      title: "2. In-Process Neural Retrieval",
      desc: "Embeddings computed locally using ONNX all-MiniLM-L6-v2 in 3–7ms with zero external network hops.",
      icon: Zap,
      tag: "< 10ms Vector Search"
    },
    {
      title: "3. Verified Knowledge Base",
      desc: "Pre-indexed against the MSMARCO-XI benchmark corpus with ground-truth gold passage sanity checks.",
      icon: Database,
      tag: "MSMARCO-XI Ground Truth"
    },
    {
      title: "4. Real-Time Fact Guardrails",
      desc: "Dual input & output guardrails prevent prompt injection and compute citation grounding before output.",
      icon: ShieldCheck,
      tag: "Hallucination Defense"
    }
  ];

  const suggestedPrompts = [
    { text: "What are the main discoveries of ISRO Pragyan rover on the moon?", category: "ISRO Space" },
    { text: "चंद्रयान-3 मिशन के मुख्य वैज्ञानिक उद्देश्य क्या हैं?", category: "Hindi Space" },
    { text: "What is quantum key distribution and how does BB84 protocol work?", category: "Quantum Physics" },
    { text: "What are the historical origins and architecture of heritage Goan estates?", category: "Heritage Culture" },
  ];

  return (
    <div id="chatbot-explainer-banner" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-5 sm:p-6 shadow-sm relative overflow-hidden">
      {/* Decorative Heritage Corner Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#B85D38]/10 via-[#C59B27]/5 to-transparent rounded-bl-full pointer-events-none" />

      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#FAF4ED] border border-[#E8D9C8] flex items-center justify-center text-[#B85D38] shadow-sm shrink-0">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[#B85D38]/10 text-[#9A4222] font-semibold text-[10px] uppercase tracking-wider">
                Voice RAG Concierge
              </span>
              <span className="text-xs text-[#78716C] font-mono">Real-Time Grounded Assistant</span>
            </div>
            <h2 className="text-lg font-serif-display font-bold text-[#1C1917] mt-0.5 tracking-tight">
              What is this Chatbot &amp; How Does it Work?
            </h2>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E7E2D8] text-xs font-semibold text-[#44403C] transition-colors self-start sm:self-auto"
        >
          <span>{isExpanded ? "Hide Architecture Guide" : "Explore How it Works"}</span>
          {isExpanded ? <ChevronUp className="w-4 h-4 text-[#B85D38]" /> : <ChevronDown className="w-4 h-4 text-[#B85D38]" />}
        </button>
      </div>

      {/* Brief Summary Line */}
      <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed mt-3 max-w-4xl">
        This is an ultra-low-latency <strong>Voice-Enabled Retrieval Augmented Generation (Voice RAG) Chatbot</strong>. 
        Unlike standard chatbots that guess answers, it speaks to an in-process local neural vector store, fetches verified factual passages in <strong className="text-[#9A4222]">under 10 milliseconds</strong>, and streams grounded answers backed by explicit source citations.
      </p>

      {/* Expandable Architecture & Quick-Start Guide */}
      {isExpanded && (
        <div className="mt-5 pt-5 border-t border-[#EAE5DB] space-y-5 animate-in fade-in duration-200">
          
          {/* 4 Feature Pillars Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {keyFeatures.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#E7E2D8] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="p-1.5 rounded-lg bg-[#FFFFFF] border border-[#E7E2D8] text-[#B85D38]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E2DDD3] text-[#78716C]">
                        {feat.tag}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-[#1C1917] mb-1">{feat.title}</h3>
                    <p className="text-[11px] text-[#57534E] leading-relaxed">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Step-by-Step Flow Ribbon */}
          <div className="p-4 rounded-xl bg-[#FAF4ED] border border-[#E8D9C8] flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="font-semibold text-[#7C2D12] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#B85D38]" />
              The 6-Stage Execution Pipeline:
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#44403C] font-mono">
              <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E0D7C9]">1. Sarvam STT</span>
              <span>→</span>
              <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E0D7C9]">2. ONNX Embed (5ms)</span>
              <span>→</span>
              <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E0D7C9]">3. Hybrid Retrieval (3ms)</span>
              <span>→</span>
              <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E0D7C9]">4. Safety Guardrail</span>
              <span>→</span>
              <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E0D7C9]">5. Gemini TTFT Stream</span>
              <span>→</span>
              <span className="px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E0D7C9]">6. Fact Verification</span>
            </div>
          </div>

        </div>
      )}

      {/* Suggested Quick Test Prompts */}
      <div className="mt-4 pt-3.5 border-t border-[#EAE5DB] flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#78716C] flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-[#B85D38]" />
          Try Asking:
        </span>
        {suggestedPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(p.text)}
            className="text-xs px-3 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E7E2D8] hover:border-[#B85D38]/40 text-[#44403C] hover:text-[#9A4222] font-medium transition-all text-left flex items-center gap-1.5"
          >
            <span className="text-[10px] text-[#B85D38] font-bold font-mono">[{p.category}]</span>
            <span className="truncate max-w-xs">{p.text}</span>
          </button>
        ))}
      </div>

    </div>
  );
};
