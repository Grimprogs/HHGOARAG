import React from 'react';
import { ChunkingStrategy, DatasetStats } from '../types';
import { Database, Sliders, Layers, BarChart3, Bot, Sparkles, HelpCircle, Activity, BookOpen } from 'lucide-react';

export type AppNavView = 'chat' | 'telemetry' | 'dataset' | 'explainer';

interface HeaderProps {
  strategy: ChunkingStrategy;
  setStrategy: (s: ChunkingStrategy) => void;
  responseStyle: string;
  setResponseStyle: (s: string) => void;
  topK: number;
  setTopK: (k: number) => void;
  datasetStats: DatasetStats | null;
  onOpenDatasetModal: () => void;
  onOpenBenchmarkModal: () => void;
  activeView: AppNavView;
  setActiveView: (view: AppNavView) => void;
}

export const Header: React.FC<HeaderProps> = ({
  strategy,
  setStrategy,
  responseStyle,
  setResponseStyle,
  topK,
  setTopK,
  datasetStats,
  onOpenDatasetModal,
  onOpenBenchmarkModal,
  activeView,
  setActiveView,
}) => {
  return (
    <header id="app-header" className="border-b border-[#E7E2D8] bg-[#FAF7F2]/95 sticky top-0 z-40 px-4 sm:px-6 py-3 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-[#B85D38] rounded-xl flex items-center justify-center font-brand font-extrabold text-[#FFFFFF] text-base shadow-sm shadow-[#B85D38]/20 border border-[#9A4222]">
            H
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-serif-display font-bold tracking-tight text-[#1C1917] flex items-center gap-2">
                VOICE RAG CONCIERGE
                <span className="text-[#9A4222] font-mono font-bold text-[10px] px-2 py-0.5 rounded-full bg-[#B85D38]/10 border border-[#B85D38]/20">
                  ChatGPT Mode
                </span>
              </h1>
            </div>
            <p className="text-[10px] text-[#78716C] flex items-center gap-1.5 font-medium">
              <span className="text-[#B85D38] font-semibold">Sarvam STT</span>
              <span className="text-[#D5CBBA]">•</span>
              <span>In-Process Vector Store</span>
              <span className="text-[#D5CBBA]">•</span>
              <span className="text-[#15803D] font-bold">&le; 200ms Budget</span>
            </p>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap items-center gap-2">
          
          <div className="flex items-center bg-[#FFFFFF] border border-[#E7E2D8] rounded-xl p-1 text-xs shadow-sm">
            <button
              id="tab-chat"
              onClick={() => setActiveView('chat')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeView === 'chat'
                  ? 'bg-[#B85D38] text-[#FFFFFF] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Chat View</span>
            </button>
            <button
              id="tab-telemetry"
              onClick={() => setActiveView('telemetry')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeView === 'telemetry'
                  ? 'bg-[#B85D38] text-[#FFFFFF] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Pipeline &amp; Latency</span>
            </button>
            <button
              id="tab-dataset"
              onClick={() => setActiveView('dataset')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeView === 'dataset'
                  ? 'bg-[#B85D38] text-[#FFFFFF] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Knowledge Base</span>
            </button>
            <button
              id="tab-explainer"
              onClick={() => setActiveView('explainer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all font-semibold ${
                activeView === 'explainer'
                  ? 'bg-[#B85D38] text-[#FFFFFF] shadow-sm'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>How it Works</span>
            </button>
          </div>

          {/* Quick Benchmark Button */}
          <button
            id="benchmark-modal-btn"
            onClick={onOpenBenchmarkModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E7E2D8] text-xs font-bold text-[#9A4222] transition-colors shadow-sm"
            title="Launch 15-query automated latency benchmark"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B85D38]" />
            <span>Benchmark</span>
          </button>

          {/* Strategy Selector */}
          <div className="hidden lg:flex items-center bg-[#FFFFFF] border border-[#E7E2D8] rounded-xl px-2 py-1 text-xs shadow-sm">
            <span className="text-[#78716C] mr-1.5 font-bold text-[10px] uppercase tracking-wider">Strategy:</span>
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value as ChunkingStrategy)}
              className="bg-transparent text-[#9A4222] font-semibold text-xs focus:outline-none cursor-pointer"
            >
              <option value="metadata_aware">Metadata-Aware (Enriched)</option>
              <option value="semantic">Semantic (Sentence)</option>
              <option value="fixed">Fixed Window (Overlap)</option>
            </select>
          </div>

          {/* Persona / Style Selector */}
          <div className="hidden lg:flex items-center bg-[#FFFFFF] border border-[#E7E2D8] rounded-xl px-2 py-1 text-xs shadow-sm">
            <span className="text-[#78716C] mr-1.5 font-bold text-[10px] uppercase tracking-wider">Style:</span>
            <select
              value={responseStyle}
              onChange={(e) => setResponseStyle(e.target.value)}
              className="bg-transparent text-[#9A4222] font-semibold text-xs focus:outline-none cursor-pointer"
            >
              <option value="concise">Concise & Direct</option>
              <option value="storytelling">Storytelling & Creative</option>
            </select>
          </div>

        </div>

      </div>
    </header>
  );
};
