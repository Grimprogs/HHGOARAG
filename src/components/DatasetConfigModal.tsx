import React, { useState } from 'react';
import { DatasetStats } from '../types';
import { X, Database, Plus, FileText, Layers } from 'lucide-react';

interface DatasetConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  datasetStats: DatasetStats | null;
  onDocumentAdded: () => void;
}

export const DatasetConfigModal: React.FC<DatasetConfigModalProps> = ({
  isOpen,
  onClose,
  datasetStats,
  onDocumentAdded,
}) => {
  const [activeTab, setActiveTab] = useState<'browse' | 'add' | 'strategies'>('browse');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Science & Space');
  const [newContent, setNewContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAddDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const res = await fetch('/api/dataset/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory.trim(),
          content: newContent.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatusMessage("Document ingested & embedded locally into in-memory vector store!");
        setNewTitle('');
        setNewContent('');
        onDocumentAdded();
      } else {
        setStatusMessage(`Upload failed: ${data.error}`);
      }
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#EAE5DB] bg-[#FAF7F2]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#FAF4ED] text-[#B85D38] border border-[#E8D9C8]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-brand text-[#1C1917]">
                Knowledge Base &amp; Chunking Index
              </h2>
              <p className="text-xs text-[#78716C]">
                MSMARCO-XI In-memory vector store with precomputed local neural embeddings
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

        {/* Tab Navigation */}
        <div className="flex border-b border-[#EAE5DB] bg-[#FAF7F2]/60 px-5 pt-3 gap-3 text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('browse')}
            className={`pb-2.5 px-1 border-b-2 transition-all ${
              activeTab === 'browse'
                ? 'border-[#B85D38] text-[#9A4222]'
                : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
            }`}
          >
            Indexed Documents ({datasetStats?.totalDocuments || 0})
          </button>
          <button
            onClick={() => setActiveTab('strategies')}
            className={`pb-2.5 px-1 border-b-2 transition-all ${
              activeTab === 'strategies'
                ? 'border-[#B85D38] text-[#9A4222]'
                : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
            }`}
          >
            Chunking Strategies
          </button>
          <button
            onClick={() => setActiveTab('add')}
            className={`pb-2.5 px-1 border-b-2 transition-all ${
              activeTab === 'add'
                ? 'border-[#B85D38] text-[#9A4222]'
                : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
            }`}
          >
            Ingest Document
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          
          {activeTab === 'browse' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="p-3 bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl">
                  <div className="text-[10px] text-[#78716C] uppercase font-bold tracking-wider">Fixed Chunks</div>
                  <div className="text-xl font-bold font-mono text-[#1C1917]">
                    {datasetStats?.chunksByStrategy.fixed || 0}
                  </div>
                </div>
                <div className="p-3 bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl">
                  <div className="text-[10px] text-[#78716C] uppercase font-bold tracking-wider">Semantic Chunks</div>
                  <div className="text-xl font-bold font-mono text-[#1C1917]">
                    {datasetStats?.chunksByStrategy.semantic || 0}
                  </div>
                </div>
                <div className="p-3 bg-[#FAF4ED] border border-[#E8D9C8] rounded-xl">
                  <div className="text-[10px] text-[#9A4222] uppercase font-bold tracking-wider">Metadata-Aware</div>
                  <div className="text-xl font-bold font-mono text-[#9A4222]">
                    {datasetStats?.chunksByStrategy.metadata_aware || 0}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {datasetStats?.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl hover:border-[#D5CBBA] transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#B85D38] shrink-0" />
                        <h4 className="text-xs font-bold text-[#1C1917]">{doc.title}</h4>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E7E2D8] text-[#78716C] font-mono">
                        {doc.category}
                      </span>
                    </div>
                    <p className="text-xs text-[#57534E] leading-relaxed font-sans">{doc.excerpt}</p>
                    <div className="mt-2 text-[10px] text-[#78716C] font-mono">
                      ID: {doc.id} • ~{doc.wordCount} words • Source: {doc.url}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'strategies' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7E2D8]">
                <h4 className="text-xs font-bold text-[#1C1917] mb-1 flex items-center gap-1.5 uppercase tracking-wider">
                  <Layers className="w-4 h-4 text-[#B85D38]" /> Strategy A: Fixed-Size with Overlap
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Splits text into uniform windows of 60-300 words with a 15-50 word overlapping stride. Ensures sliding context coverage across contiguous boundaries.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E7E2D8]">
                <h4 className="text-xs font-bold text-[#1C1917] mb-1 flex items-center gap-1.5 uppercase tracking-wider">
                  <Layers className="w-4 h-4 text-[#B85D38]" /> Strategy B: Semantic Sentence-Boundary Chunking
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Splits text on natural syntactic sentence and paragraph boundaries (<code>[.!?\n]</code>), dynamically merging cohesive thoughts up to maximum token ceilings. Prevents mid-sentence fragmentation.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FAF4ED] border border-[#E8D9C8]">
                <h4 className="text-xs font-bold text-[#9A4222] mb-1 flex items-center gap-1.5 uppercase tracking-wider">
                  <Layers className="w-4 h-4 text-[#B85D38]" /> Strategy C: Metadata-Aware Chunking (Recommended)
                </h4>
                <p className="text-xs text-[#44403C] leading-relaxed">
                  Preserves explicit hierarchical document headers (title, category, doc_id, section index) directly prepended into the chunk vector space. Enables hybrid metadata boosting during cosine retrieval.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'add' && (
            <form onSubmit={handleAddDocument} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">Document Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Heritage Architecture & Portuguese Forts of Goa"
                  required
                  className="w-full bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-2.5 text-xs text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#B85D38]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">Category / Domain</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g., Heritage & Cultural History"
                  className="w-full bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-2.5 text-xs text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#B85D38]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1">Document Content / Text</label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Paste multi-paragraph knowledge text here. It will be chunked and pre-embedded across all 3 strategies in real-time."
                  rows={6}
                  required
                  className="w-full bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-2.5 text-xs text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#B85D38] resize-none font-sans"
                />
              </div>

              {statusMessage && (
                <div className="p-3 rounded-xl bg-[#FAF4ED] border border-[#E8D9C8] text-[#9A4222] text-xs font-medium">
                  {statusMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || !newTitle.trim() || !newContent.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B85D38] hover:bg-[#9A4222] disabled:bg-[#E7E2D8] text-[#FFFFFF] disabled:text-[#A8A29E] text-xs font-bold shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                {isSubmitting ? "Generating Local Embeddings..." : "Ingest & Index Document"}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
