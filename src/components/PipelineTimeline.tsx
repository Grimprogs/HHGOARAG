import React from 'react';
import { PipelineTimings, PipelineStageLog, InputGuardrailResult, OutputGuardrailResult } from '../types';
import { CheckCircle2, AlertTriangle, Clock, ShieldCheck, Cpu, Database, Cloud, Zap } from 'lucide-react';

interface PipelineTimelineProps {
  timings?: PipelineTimings;
  stageLogs?: PipelineStageLog[];
  inputGuardrail?: InputGuardrailResult;
  outputGuardrail?: OutputGuardrailResult;
  isTargetMet?: boolean;
  isLoading?: boolean;
}

export const PipelineTimeline: React.FC<PipelineTimelineProps> = ({
  timings,
  inputGuardrail,
  outputGuardrail,
  isLoading,
}) => {
  if (!timings && !isLoading) {
    return (
      <div id="pipeline-timeline-idle" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-4 text-center text-xs text-[#78716C] shadow-sm">
        Pipeline telemetry ready. When you ask a question, real-time stage instrumentation will measure latencies here.
      </div>
    );
  }

  const internalMs = timings?.internal_pipeline_ms ?? 0;
  const targetPassed = internalMs <= 200;

  const stages = [
    {
      id: 'stt',
      name: '1. STT (Sarvam)',
      type: 'Cloud API',
      duration: timings ? `${timings.stt_ms}ms` : '...',
      countsIn200ms: false,
      icon: Cloud,
      color: 'border-[#E0D7C9] bg-[#FAF7F2] text-[#B85D38]',
      note: 'Excluded from 200ms target'
    },
    {
      id: 'embed',
      name: '2. Local Embed',
      type: 'Local In-Process',
      duration: timings ? `${timings.embed_query_ms}ms` : '...',
      countsIn200ms: true,
      icon: Cpu,
      color: 'border-[#E0D7C9] bg-[#FAF7F2] text-[#4F46E5]',
      note: 'all-MiniLM-L6-v2 in-memory'
    },
    {
      id: 'retrieval',
      name: '3. Vector Search',
      type: 'Local In-Memory',
      duration: timings ? `${timings.retrieval_ms}ms` : '...',
      countsIn200ms: true,
      icon: Database,
      color: 'border-[#E0D7C9] bg-[#FAF7F2] text-[#15803D]',
      note: 'Cosine + Hybrid re-rank'
    },
    {
      id: 'input_guard',
      name: '4. Input Guard',
      type: 'Local Safety',
      duration: timings ? `${timings.input_guardrail_ms}ms` : '...',
      countsIn200ms: true,
      icon: ShieldCheck,
      color: 'border-[#E0D7C9] bg-[#FAF7F2] text-[#B45309]',
      note: inputGuardrail?.status || 'Domain check'
    },
    {
      id: 'ttft',
      name: '5. Kickoff (TTFT)',
      type: 'Gemini Stream',
      duration: timings ? `${timings.generation_ttft_ms}ms` : '...',
      countsIn200ms: true,
      icon: Zap,
      color: 'border-[#E0D7C9] bg-[#FAF7F2] text-[#B85D38]',
      note: 'Counts toward internal target'
    },
    {
      id: 'output_guard',
      name: '6. Output Guard',
      type: 'Fact Grounding',
      duration: timings ? `${timings.output_guardrail_ms}ms` : '...',
      countsIn200ms: true,
      icon: ShieldCheck,
      color: 'border-[#E0D7C9] bg-[#FAF7F2] text-[#7C3AED]',
      note: outputGuardrail ? `${outputGuardrail.groundingScore}% Grounded` : 'Citation check'
    }
  ];

  return (
    <div id="pipeline-timeline-section" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-5 sm:p-6 shadow-sm">
      
      {/* Header with Target Status Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#EAE5DB]">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#B85D38]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-brand">
            Pipeline Stage Instrumentation &amp; Latency Budget
          </h3>
        </div>

        {timings && (
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 border uppercase tracking-wider ${
              targetPassed
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 shadow-sm'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              {targetPassed ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
              )}
              Internal Pipeline: <span className="font-mono font-black">{internalMs}ms</span>
              <span className="text-[10px] opacity-90">({targetPassed ? 'PASSED ≤ 200ms' : '> 200ms'})</span>
            </div>

            <div className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#E7E2D8] text-[#78716C] text-xs font-mono">
              Total End-to-End: <span className="text-[#1C1917] font-semibold">{timings.end_to_end_ms}ms</span>
            </div>
          </div>
        )}
      </div>

      {/* Stage Grid Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-4">
        {stages.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.id}
              id={`stage-card-${st.id}`}
              className="rounded-xl p-3 border border-[#E7E2D8] bg-[#FAF7F2] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-[#57534E] mb-1">
                  <span className="truncate">{st.name}</span>
                  <Icon className="w-3.5 h-3.5 shrink-0 text-[#B85D38]" />
                </div>
                <div className="flex items-baseline gap-1.5 my-1">
                  <span className="text-base font-bold font-mono text-[#1C1917]">
                    {st.duration}
                  </span>
                  {st.countsIn200ms && (
                    <span className="text-[9px] text-[#15803D] font-mono font-bold">
                      [Target]
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-1 pt-1.5 border-t border-[#EAE5DB] text-[10px] text-[#78716C] flex flex-col gap-0.5">
                <span className="font-medium text-[#44403C]">{st.type}</span>
                <span className="truncate" title={st.note}>{st.note}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Timing Waterfall Bar */}
      {timings && (
        <div className="mt-4 pt-3.5 border-t border-[#EAE5DB]">
          <div className="flex items-center justify-between text-[11px] text-[#78716C] mb-1.5 font-medium">
            <span className="font-bold uppercase tracking-wider text-[10px]">Internal Budget Execution:</span>
            <span className="font-mono text-[#9A4222] font-bold">{internalMs}ms / 200ms target</span>
          </div>

          <div className="h-3 w-full bg-[#FAF7F2] rounded-full overflow-hidden flex border border-[#E7E2D8] p-0.5">
            {/* Embed */}
            <div
              style={{ width: `${Math.max(4, (timings.embed_query_ms / (internalMs || 1)) * 100)}%` }}
              className="bg-[#4F46E5] h-full rounded-l-full"
              title={`Local Embedding: ${timings.embed_query_ms}ms`}
            />
            {/* Retrieval */}
            <div
              style={{ width: `${Math.max(4, (timings.retrieval_ms / (internalMs || 1)) * 100)}%` }}
              className="bg-[#15803D] h-full"
              title={`Vector Retrieval: ${timings.retrieval_ms}ms`}
            />
            {/* Input Guardrail */}
            <div
              style={{ width: `${Math.max(4, (timings.input_guardrail_ms / (internalMs || 1)) * 100)}%` }}
              className="bg-[#B45309] h-full"
              title={`Input Guardrail: ${timings.input_guardrail_ms}ms`}
            />
            {/* TTFT Kickoff */}
            <div
              style={{ width: `${Math.max(4, (timings.generation_ttft_ms / (internalMs || 1)) * 100)}%` }}
              className="bg-[#B85D38] h-full"
              title={`Kickoff TTFT: ${timings.generation_ttft_ms}ms`}
            />
            {/* Output Guardrail */}
            <div
              style={{ width: `${Math.max(4, (timings.output_guardrail_ms / (internalMs || 1)) * 100)}%` }}
              className="bg-[#7C3AED] h-full rounded-r-full"
              title={`Output Guardrail: ${timings.output_guardrail_ms}ms`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-[10px] text-[#78716C] font-mono">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#4F46E5]"></span>
              <span>Embed ({timings.embed_query_ms}ms)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#15803D]"></span>
              <span>Vector Search ({timings.retrieval_ms}ms)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#B45309]"></span>
              <span>In-Guard ({timings.input_guardrail_ms}ms)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#B85D38]"></span>
              <span>Kickoff TTFT ({timings.generation_ttft_ms}ms)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#7C3AED]"></span>
              <span>Out-Guard ({timings.output_guardrail_ms}ms)</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
