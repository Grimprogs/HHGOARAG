import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { Sparkles, ShieldCheck, AlertOctagon, CheckCircle, Copy, Check, Volume2, VolumeX, Bot, ShieldAlert, Cpu } from 'lucide-react';
import { InputGuardrailResult, OutputGuardrailResult, ScoredChunk } from '../types';

interface AnswerPanelProps {
  query?: string;
  answer: string;
  isStreaming: boolean;
  inputGuardrail?: InputGuardrailResult;
  outputGuardrail?: OutputGuardrailResult;
  retrievedChunks?: ScoredChunk[];
  ttftMs?: number;
  totalGenMs?: number;
  embeddingEngine?: string;
}

export const AnswerPanel: React.FC<AnswerPanelProps> = ({
  query,
  answer,
  isStreaming,
  inputGuardrail,
  outputGuardrail,
  retrievedChunks = [],
  ttftMs,
  totalGenMs,
  embeddingEngine,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleCopy = () => {
    if (!answer) return;
    navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeakAnswer = () => {
    if (!answer) return;

    if (isPlayingAudio) {
      window.speechSynthesis?.cancel();
      setIsPlayingAudio(false);
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Strip markdown asterisks and hash marks for natural speech
      const cleanText = answer.replace(/[#*`_\[\]()]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);

      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!answer && !isStreaming) {
    return (
      <div id="answer-panel-empty" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-8 text-center text-[#78716C] shadow-sm">
        <div className="h-12 w-12 rounded-xl bg-[#FAF4ED] border border-[#E8D9C8] flex items-center justify-center mx-auto mb-3 text-[#B85D38]">
          <Bot className="w-6 h-6" />
        </div>
        <p className="text-sm font-serif-display font-bold text-[#1C1917]">Conversational Assistant Ready</p>
        <p className="text-xs text-[#78716C] mt-1 max-w-md mx-auto">
          Tap the microphone or choose a sample prompt to start the voice retrieval pipeline and stream grounded answers.
        </p>
      </div>
    );
  }

  const groundingScore = outputGuardrail?.groundingScore ?? 100;
  const isGrounded = outputGuardrail?.passed !== false;

  return (
    <div id="answer-panel" className="bg-[#FFFFFF] border border-[#E7E2D8] border-l-4 border-l-[#B85D38] rounded-2xl p-5 sm:p-6 shadow-sm relative">
      
      {/* Top Bar: Title, Audio Player & Guardrail Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[#EAE5DB]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#B85D38]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-brand">
            Grounded Concierge Response
          </h3>
          {isStreaming && (
            <span className="flex items-center gap-1.5 text-[11px] text-[#B85D38] font-mono">
              <span className="h-2 w-2 rounded-full bg-[#B85D38] animate-ping"></span>
              Streaming response...
            </span>
          )}
        </div>

        {/* Action Controls & Guardrail Badges */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          
          {/* TTS Audio Playback Button */}
          <button
            onClick={handleSpeakAnswer}
            disabled={!answer || isStreaming}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
              isPlayingAudio
                ? 'bg-[#B85D38] text-white border-[#9A4222]'
                : 'bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#44403C] border-[#E7E2D8]'
            }`}
            title={isPlayingAudio ? "Stop Audio" : "Listen to answer (Speech Synthesizer)"}
          >
            {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#B85D38]" />}
            <span>{isPlayingAudio ? "Stop Voice" : "Play Voice"}</span>
          </button>

          {/* Input Guardrail Badge */}
          {inputGuardrail && (
            <div
              id="input-guardrail-badge"
              className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] flex items-center gap-1.5 ${
                inputGuardrail.passed
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border border-rose-200'
              }`}
              title={inputGuardrail.reason || 'Input safety checked'}
            >
              {inputGuardrail.passed ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              )}
              Input: {inputGuardrail.passed ? 'Verified' : 'Blocked'}
            </div>
          )}

          {/* Output Guardrail Grounding Badge */}
          {outputGuardrail && (
            <div
              id="output-guardrail-badge"
              className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] flex items-center gap-1.5 ${
                isGrounded
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-amber-100 text-amber-900 border border-amber-300'
              }`}
              title={`Context grounding score: ${groundingScore}%`}
            >
              {isGrounded ? (
                <CheckCircle className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <AlertOctagon className="w-3.5 h-3.5 text-amber-700" />
              )}
              Grounding: {groundingScore}%
            </div>
          )}

          {/* Copy Button */}
          <button
            id="copy-answer-btn"
            onClick={handleCopy}
            disabled={!answer}
            className="p-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E7E2D8] text-[#78716C] hover:text-[#1C1917] transition-colors"
            title="Copy Answer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Answer Content */}
      <div className="text-[#292524] text-sm leading-relaxed prose max-w-none prose-p:my-2.5 prose-headings:my-3 prose-strong:text-[#9A4222] font-sans">
        <Markdown>{answer}</Markdown>
        {isStreaming && (
          <span className="inline-block w-1.5 h-4 ml-1 bg-[#B85D38] animate-pulse align-middle" />
        )}
      </div>

      {/* Grounding Source Attribution Chips */}
      {retrievedChunks.length > 0 && (
        <div className="mt-5 pt-4 border-t border-[#EAE5DB] flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-[#78716C] uppercase tracking-wider">
            Verified Knowledge Sources ({retrievedChunks.length}):
          </span>
          {retrievedChunks.map((chunk) => (
            <div
              key={chunk.id}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E2D8] text-xs text-[#44403C] hover:border-[#B85D38]/40 transition-colors"
              title={`Score: ${(chunk.combinedScore * 100).toFixed(1)}% | Strategy: ${chunk.strategy}`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#B85D38]"></span>
              <span className="font-medium truncate max-w-[180px]">{chunk.docTitle}</span>
              <span className="text-[10px] font-mono font-bold text-[#9A4222]">
                {(chunk.combinedScore * 100).toFixed(0)}% Match
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Generation Telemetry Footer */}
      {(ttftMs !== undefined || totalGenMs !== undefined) && (
        <div className="mt-3 flex flex-wrap items-center justify-between text-[11px] text-[#78716C] font-mono border-t border-[#F2ECE1] pt-2.5">
          <div>
            Time to First Token: <span className="text-[#9A4222] font-bold">{ttftMs}ms</span>
          </div>
          <div>
            Total LLM Streaming: <span className="text-[#1C1917] font-semibold">{totalGenMs}ms</span>
          </div>
          <div>
            Model: <span className="text-[#1C1917] font-semibold">gemini-3.7-flash</span>
          </div>
        </div>
      )}

    </div>
  );
};
