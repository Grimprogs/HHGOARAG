import React, { useState } from 'react';
import { X, Play, BarChart3, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

interface BenchmarkRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBenchmarkComplete?: () => void;
}

export const BenchmarkRunnerModal: React.FC<BenchmarkRunnerModalProps> = ({
  isOpen,
  onClose,
  onBenchmarkComplete,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const runBenchmark = async () => {
    setIsRunning(true);
    setError(null);
    setResults(null);

    try {
      const res = await fetch('/api/benchmark');
      const data = await res.json();
      if (res.ok) {
        setResults(data);
        if (onBenchmarkComplete) onBenchmarkComplete();
      } else {
        setError(data.error || "Benchmark run failed.");
      }
    } catch (err: any) {
      setError(`Network error: ${err.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#EAE5DB] bg-[#FAF7F2]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#FAF4ED] text-[#B85D38] border border-[#E8D9C8]">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-brand text-[#1C1917]">
                Automated Latency &amp; Strategy Benchmark Suite
              </h2>
              <p className="text-xs text-[#78716C]">
                Executes 15 end-to-end queries across Fixed, Semantic, and Metadata-Aware chunking
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#78716C] hover:text-[#1C1917] hover:bg-[#EAE5DB] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7E2D8] text-xs text-[#57534E] space-y-2">
            <p className="font-bold uppercase tracking-wider text-[#1C1917] flex items-center gap-1.5 text-xs">
              <Sparkles className="w-4 h-4 text-[#B85D38]" />
              Benchmark Protocol &amp; Latency Audit:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[#57534E]">
              <li>Tests 5 multi-domain queries across 3 chunking strategies (15 pipeline runs).</li>
              <li>Evaluates in-process embedding speed, vector search latency, and Time to First Token (TTFT).</li>
              <li>Calculates empirical P50, P70, P100 latency and compliance against the &le; 200ms internal pipeline target.</li>
            </ul>
          </div>

          {!results && !isRunning && (
            <div className="py-8 text-center">
              <button
                id="start-benchmark-btn"
                onClick={runBenchmark}
                className="px-6 py-3 rounded-xl bg-[#B85D38] hover:bg-[#9A4222] text-[#FFFFFF] font-bold text-xs uppercase tracking-wider shadow-md shadow-[#B85D38]/20 transition-all active:scale-95 flex items-center gap-2 mx-auto"
              >
                <Play className="w-4 h-4 fill-current" />
                Launch Automated Latency Benchmark
              </button>
            </div>
          )}

          {isRunning && (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#B85D38] mx-auto" />
              <p className="text-sm font-bold text-[#1C1917]">Executing Benchmark Suite...</p>
              <p className="text-xs text-[#78716C] font-mono">Running vector searches and streaming generation tests</p>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {error}
            </div>
          )}

          {results && (
            <div className="space-y-4 animate-in fade-in">
              {/* Summary Cards */}
              <div className="grid grid-cols-4 gap-3">
                <div className="p-3 bg-[#FAF4ED] border border-[#E8D9C8] rounded-xl">
                  <div className="text-[10px] text-[#9A4222] font-bold uppercase tracking-wider">&lt; 200ms Rate</div>
                  <div className="text-2xl font-bold font-mono text-[#9A4222]">
                    {results.summary.pct_under_200ms}%
                  </div>
                </div>
                <div className="p-3 bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl">
                  <div className="text-[10px] text-[#78716C] font-bold uppercase tracking-wider">P50 (Median)</div>
                  <div className="text-2xl font-bold font-mono text-[#15803D]">
                    {results.summary.p50_internal_ms}ms
                  </div>
                </div>
                <div className="p-3 bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl">
                  <div className="text-[10px] text-[#78716C] font-bold uppercase tracking-wider">P70 Latency</div>
                  <div className="text-2xl font-bold font-mono text-[#15803D]">
                    {results.summary.p70_internal_ms}ms
                  </div>
                </div>
                <div className="p-3 bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl">
                  <div className="text-[10px] text-[#78716C] font-bold uppercase tracking-wider">P100 (Max)</div>
                  <div className="text-2xl font-bold font-mono text-[#1C1917]">
                    {results.summary.p100_internal_ms}ms
                  </div>
                </div>
              </div>

              {/* Runs Table */}
              <div className="overflow-x-auto max-h-56 border border-[#E7E2D8] rounded-xl bg-[#FFFFFF]">
                <table className="w-full text-left text-xs font-mono text-[#1C1917]">
                  <thead className="bg-[#FAF7F2] text-[#78716C] text-[10px] uppercase sticky top-0 border-b border-[#E7E2D8]">
                    <tr>
                      <th className="p-2.5">Query</th>
                      <th className="p-2.5">Strategy</th>
                      <th className="p-2.5 text-[#9A4222]">Internal MS</th>
                      <th className="p-2.5">Embed MS</th>
                      <th className="p-2.5">Retrieval MS</th>
                      <th className="p-2.5">TTFT MS</th>
                      <th className="p-2.5">Grounding</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE5DB]">
                    {results.runs.map((r: any, idx: number) => (
                      <tr key={idx} className="hover:bg-[#FAF7F2] transition-colors">
                        <td className="p-2.5 max-w-[200px] truncate text-[#1C1917] font-sans" title={r.query}>
                          {r.query}
                        </td>
                        <td className="p-2.5 text-[#78716C]">{r.strategy}</td>
                        <td className="p-2.5 font-bold text-[#15803D]">{r.internal_pipeline_ms}ms</td>
                        <td className="p-2.5 text-[#4F46E5]">{r.embed_query_ms}ms</td>
                        <td className="p-2.5 text-[#15803D]">{r.retrieval_ms}ms</td>
                        <td className="p-2.5 text-[#B85D38]">{r.ttft_ms}ms</td>
                        <td className="p-2.5 text-[#15803D] font-bold">{r.groundingScore}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={runBenchmark}
                  className="px-4 py-2 rounded-xl bg-[#B85D38] hover:bg-[#9A4222] text-xs font-bold uppercase tracking-wider text-[#FFFFFF] transition-colors shadow-sm"
                >
                  Re-run Benchmark
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
