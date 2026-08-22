import React, { useState } from 'react';
import { PipelineExecutionResult } from '../types';
import { BarChart3, Download, FileSpreadsheet, Trash2, Activity, CheckCircle2 } from 'lucide-react';

interface LatencyAnalyticsPanelProps {
  history: PipelineExecutionResult[];
  onClearHistory: () => void;
}

export const LatencyAnalyticsPanel: React.FC<LatencyAnalyticsPanelProps> = ({
  history,
  onClearHistory,
}) => {
  const [activeTab, setActiveTab] = useState<'metrics' | 'table'>('metrics');

  const calculatePercentile = (values: number[], percentile: number): number => {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.floor(sorted.length * percentile);
    return sorted[Math.min(index, sorted.length - 1)];
  };

  const internalTimes = history.map(h => h.timings.internal_pipeline_ms);
  const endToEndTimes = history.map(h => h.timings.end_to_end_ms);
  const embedTimes = history.map(h => h.timings.embed_query_ms);
  const retrievalTimes = history.map(h => h.timings.retrieval_ms);
  const ttftTimes = history.map(h => h.timings.generation_ttft_ms);

  const p50Internal = calculatePercentile(internalTimes, 0.5);
  const p70Internal = calculatePercentile(internalTimes, 0.7);
  const p100Internal = calculatePercentile(internalTimes, 1.0);

  const p50E2E = calculatePercentile(endToEndTimes, 0.5);
  const p70E2E = calculatePercentile(endToEndTimes, 0.7);
  const p100E2E = calculatePercentile(endToEndTimes, 1.0);

  const under200Count = history.filter(h => h.timings.internal_pipeline_ms <= 200).length;
  const pctUnder200 = history.length > 0 ? ((under200Count / history.length) * 100).toFixed(1) : "0.0";

  // Export to JSON
  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `voice_rag_latency_benchmark_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export to CSV
  const exportCSV = () => {
    const headers = [
      "Run_ID",
      "Timestamp",
      "Query",
      "Strategy",
      "Internal_Pipeline_MS (Target <= 200ms)",
      "Target_Met",
      "STT_Cloud_MS",
      "Local_Embed_MS",
      "Local_Retrieval_MS",
      "Input_Guardrail_MS",
      "Kickoff_TTFT_MS",
      "Output_Guardrail_MS",
      "LLM_Total_Gen_MS",
      "End_to_End_MS",
      "Grounding_Score_Pct",
    ];

    const rows = history.map(h => [
      `"${h.id}"`,
      `"${h.timestamp}"`,
      `"${h.query.replace(/"/g, '""')}"`,
      `"${h.strategy}"`,
      h.timings.internal_pipeline_ms,
      h.timings.internal_pipeline_ms <= 200 ? "PASS" : "FAIL",
      h.timings.stt_ms,
      h.timings.embed_query_ms,
      h.timings.retrieval_ms,
      h.timings.input_guardrail_ms,
      h.timings.generation_ttft_ms,
      h.timings.output_guardrail_ms,
      h.timings.generation_total_ms,
      h.timings.end_to_end_ms,
      h.outputGuardrail.groundingScore,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `voice_rag_latency_metrics_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div id="latency-analytics-section" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-5 sm:p-6 shadow-sm">
      
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#EAE5DB]">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#B85D38]" />
          <div>
            <h3 className="text-sm font-bold text-[#1C1917] uppercase tracking-wider font-brand flex items-center gap-2">
              Latency Instrumentation &amp; Benchmark Analytics
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E7E2D8] text-[#78716C] font-bold">
                {history.length} Queries Logged
              </span>
            </h3>
            <p className="text-xs text-[#78716C]">
              &lt;200ms target: Local RAG pipeline (Embed + Retrieval + Guardrails). Cloud LLM generation (TTFT) tracked separately.
            </p>
          </div>
        </div>

        {/* Tab & Action Buttons */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-0.5 text-xs">
            <button
              onClick={() => setActiveTab('metrics')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                activeTab === 'metrics' ? 'bg-[#FFFFFF] text-[#B85D38] shadow-sm' : 'text-[#78716C] hover:text-[#1C1917]'
              }`}
            >
              Summary Cards
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                activeTab === 'table' ? 'bg-[#FFFFFF] text-[#B85D38] shadow-sm' : 'text-[#78716C] hover:text-[#1C1917]'
              }`}
            >
              Run History Table
            </button>
          </div>

          <button
            id="export-csv-btn"
            onClick={exportCSV}
            disabled={history.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E7E2D8] text-xs font-bold text-[#9A4222] disabled:opacity-40 transition-colors"
            title="Export CSV for Hackathon analytics"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            CSV
          </button>

          <button
            id="export-json-btn"
            onClick={exportJSON}
            disabled={history.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#E7E2D8] text-xs font-bold text-[#57534E] disabled:opacity-40 transition-colors"
            title="Export full JSON payload"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>

          {history.length > 0 && (
            <button
              id="clear-history-btn"
              onClick={onClearHistory}
              className="p-1.5 rounded-xl bg-[#FAF7F2] hover:bg-rose-50 border border-[#E7E2D8] text-[#78716C] hover:text-rose-600 transition-colors"
              title="Clear Benchmark History"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {history.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#78716C]">
          Run your first query or launch the latency benchmark to populate running percentile statistics.
        </div>
      ) : activeTab === 'metrics' ? (
        <>
          {/* Main KPI Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            
            {/* Primary Target KPI Card */}
            <div className="bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#9A4222] font-bold uppercase tracking-wider mb-1">
                <span>&lt; 200ms Pass Rate</span>
                <Activity className="w-4 h-4 text-[#B85D38]" />
              </div>
              <div className="my-2">
                <div className="text-3xl font-black font-mono text-[#9A4222]">
                  {pctUnder200}%
                </div>
                <div className="text-[11px] text-[#78716C] mt-1">
                  {under200Count} of {history.length} runs under 200ms internal target
                </div>
              </div>
              <div className="h-1.5 w-full bg-[#EAE5DB] rounded-full overflow-hidden">
                <div
                  className="bg-[#B85D38] h-full rounded-full transition-all"
                  style={{ width: `${pctUnder200}%` }}
                />
              </div>
            </div>

            {/* Internal Pipeline Percentiles */}
            <div className="bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-4">
              <div className="text-xs text-[#57534E] font-bold uppercase tracking-wider mb-2">
                Internal Pipeline (P50/P70/P100)
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                <div className="flex justify-between items-center py-0.5 border-b border-[#EAE5DB]">
                  <span className="text-[#78716C]">P50 (Median):</span>
                  <span className="text-[#15803D] font-bold">{p50Internal}ms</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-[#EAE5DB]">
                  <span className="text-[#78716C]">P70:</span>
                  <span className="text-[#15803D] font-bold">{p70Internal}ms</span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-[#78716C]">P100 (Max):</span>
                  <span className="text-[#1C1917] font-bold">{p100Internal}ms</span>
                </div>
              </div>
            </div>

            {/* End-to-End Latency Percentiles */}
            <div className="bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-4">
              <div className="text-xs text-[#57534E] font-bold uppercase tracking-wider mb-2">
                End-to-End (P50/P70/P100)
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                <div className="flex justify-between items-center py-0.5 border-b border-[#EAE5DB]">
                  <span className="text-[#78716C]">P50 (Median):</span>
                  <span className="text-[#1C1917] font-bold">{p50E2E}ms</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-[#EAE5DB]">
                  <span className="text-[#78716C]">P70:</span>
                  <span className="text-[#1C1917] font-bold">{p70E2E}ms</span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-[#78716C]">P100 (Max):</span>
                  <span className="text-[#1C1917] font-bold">{p100E2E}ms</span>
                </div>
              </div>
            </div>

            {/* Stage Averages */}
            <div className="bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-4">
              <div className="text-xs text-[#57534E] font-bold uppercase tracking-wider mb-2">
                Stage Averages
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between text-[#78716C]">
                  <span>Local Embedding:</span>
                  <span className="text-[#4F46E5] font-semibold">
                    {history.length > 0 ? (embedTimes.reduce((a,b)=>a+b,0)/history.length).toFixed(1) : 0}ms
                  </span>
                </div>
                <div className="flex justify-between text-[#78716C]">
                  <span>Local Retrieval:</span>
                  <span className="text-[#15803D] font-semibold">
                    {history.length > 0 ? (retrievalTimes.reduce((a,b)=>a+b,0)/history.length).toFixed(1) : 0}ms
                  </span>
                </div>
                <div className="flex justify-between text-[#78716C]">
                  <span>Kickoff TTFT:</span>
                  <span className="text-[#B85D38] font-semibold">
                    {history.length > 0 ? (ttftTimes.reduce((a,b)=>a+b,0)/history.length).toFixed(1) : 0}ms
                  </span>
                </div>
              </div>
            </div>

          </div>
        </>
      ) : (
        /* Full Run History Table */
        <div className="overflow-x-auto max-h-72 border border-[#E7E2D8] rounded-xl">
          <table className="w-full text-left text-xs font-mono text-[#1C1917]">
            <thead className="bg-[#FAF7F2] text-[#78716C] uppercase text-[10px] tracking-wider sticky top-0 border-b border-[#E7E2D8]">
              <tr>
                <th className="p-2.5">Time</th>
                <th className="p-2.5">Query</th>
                <th className="p-2.5">Strategy</th>
                <th className="p-2.5 text-[#9A4222]">Internal MS</th>
                <th className="p-2.5">STT MS</th>
                <th className="p-2.5">Embed MS</th>
                <th className="p-2.5">Retrieval MS</th>
                <th className="p-2.5">TTFT MS</th>
                <th className="p-2.5">E2E MS</th>
                <th className="p-2.5">Grounded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE5DB] bg-[#FFFFFF]">
              {history.map((run) => {
                const isPass = run.timings.internal_pipeline_ms <= 200;
                return (
                  <tr key={run.id} className="hover:bg-[#FAF7F2] transition-colors">
                    <td className="p-2.5 text-[#78716C] whitespace-nowrap">
                      {new Date(run.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-2.5 max-w-xs truncate text-[#1C1917] font-sans font-medium" title={run.query}>
                      {run.query}
                    </td>
                    <td className="p-2.5">
                      <span className="px-1.5 py-0.5 rounded bg-[#FAF7F2] border border-[#E7E2D8] text-[#57534E] text-[10px]">
                        {run.strategy}
                      </span>
                    </td>
                    <td className="p-2.5 font-bold">
                      <span className={isPass ? 'text-[#15803D] font-bold' : 'text-[#B45309] font-bold'}>
                        {run.timings.internal_pipeline_ms}ms
                      </span>
                    </td>
                    <td className="p-2.5 text-[#78716C]">{run.timings.stt_ms}ms</td>
                    <td className="p-2.5 text-[#4F46E5]">{run.timings.embed_query_ms}ms</td>
                    <td className="p-2.5 text-[#15803D]">{run.timings.retrieval_ms}ms</td>
                    <td className="p-2.5 text-[#B85D38]">{run.timings.generation_ttft_ms}ms</td>
                    <td className="p-2.5 text-[#1C1917]">{run.timings.end_to_end_ms}ms</td>
                    <td className="p-2.5 text-[#15803D] font-bold">{run.outputGuardrail.groundingScore}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
