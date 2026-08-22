import React, { useState } from 'react';
import { ScoredChunk } from '../types';
import { ChevronDown, ChevronUp, Database } from 'lucide-react';

interface RetrievedChunksPanelProps {
  chunks: ScoredChunk[];
  query: string;
}

export const RetrievedChunksPanel: React.FC<RetrievedChunksPanelProps> = ({
  chunks,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  if (chunks.length === 0) return null;

  return (
    <div id="retrieved-chunks-section" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-5 sm:p-6 shadow-sm">
      
      {/* Header Toggle */}
      <button
        id="toggle-retrieved-chunks-btn"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left group"
      >
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#B85D38]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] group-hover:text-[#9A4222] transition-colors font-brand">
            Retrieved Context Chunks ({chunks.length} Top-K)
          </h3>
          <span className="text-[11px] text-[#78716C] font-mono">
            (Local Vector Search)
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#78716C] group-hover:text-[#1C1917]">
          <span className="text-[11px] font-bold uppercase tracking-wider">{isOpen ? 'Collapse' : 'Expand'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4 text-[#B85D38]" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {/* Chunks List */}
      {isOpen && (
        <div className="mt-4 space-y-3.5">
          {chunks.map((chunk, index) => {
            const scorePct = (chunk.combinedScore * 100).toFixed(1);
            const vecPct = (chunk.vectorScore * 100).toFixed(1);
            const kwPct = (chunk.keywordScore * 100).toFixed(1);
            const metaPct = (chunk.metadataScore * 100).toFixed(1);

            return (
              <div
                key={chunk.id}
                id={`chunk-item-${index}`}
                className="bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-4 transition-all hover:border-[#D5CBBA]"
              >
                {/* Chunk Header Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="h-5 w-5 rounded-full bg-[#B85D38]/10 text-[#9A4222] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-bold text-[#1C1917] truncate">
                      {chunk.docTitle}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E7E2D8] text-[#78716C] font-mono shrink-0">
                      {chunk.category}
                    </span>
                  </div>

                  {/* Strategy Badge & Score Pill */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold bg-[#FFFFFF] text-[#78716C] border border-[#E7E2D8]">
                      {chunk.strategy}
                    </span>

                    <div className="px-2.5 py-0.5 rounded-full bg-[#B85D38] text-[#FFFFFF] text-xs font-mono font-bold">
                      {scorePct}% Match
                    </div>
                  </div>
                </div>

                {/* Score Breakdown Pills */}
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#78716C] font-mono mb-2.5 pb-2 border-b border-[#EAE5DB]">
                  <span>Cosine: <b className="text-[#1C1917]">{vecPct}%</b></span>
                  <span>•</span>
                  <span>Lexical: <b className="text-[#1C1917]">{kwPct}%</b></span>
                  <span>•</span>
                  <span>Meta Boost: <b className="text-[#1C1917]">{metaPct}%</b></span>
                  {chunk.matchedKeywords.length > 0 && (
                    <>
                      <span>•</span>
                      <span className="text-[#9A4222] font-medium">
                        Keywords: {chunk.matchedKeywords.slice(0, 3).join(", ")}
                      </span>
                    </>
                  )}
                </div>

                {/* Chunk Body Text */}
                <div className="text-xs text-[#44403C] font-normal leading-relaxed bg-[#FFFFFF] rounded-lg p-3 border border-[#E7E2D8] font-sans">
                  <p className="whitespace-pre-wrap">{chunk.text}</p>
                </div>

                {/* Chunk Metadata Footer */}
                <div className="mt-2 flex flex-wrap items-center justify-between text-[10px] text-[#78716C] font-mono">
                  <div>
                    Doc ID: {chunk.docId} | Chunk {chunk.metadata.chunkIndex + 1}/{chunk.metadata.totalChunks || 1} (~{chunk.metadata.tokenCountApprox} tokens)
                  </div>
                  {chunk.metadata.sectionHeading && (
                    <div className="text-[#57534E]">
                      Section: {chunk.metadata.sectionHeading}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
