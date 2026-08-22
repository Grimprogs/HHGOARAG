import React, { useState, useEffect, useRef } from 'react';
import { ChunkingStrategy, DatasetStats, PipelineExecutionResult } from './types';
import { ChatGPTView, ChatMessage } from './components/ChatGPTView';
import { LoadingScreen } from './components/LoadingScreen';
import { 
  Plus, FolderPlus, Folder, FolderOpen, MessageSquare, 
  Pencil, Trash2, Check, X, Upload, FileText, ChevronRight, ChevronDown,
  Database
} from 'lucide-react';

// --- Types ---
export interface ChatSession {
  id: string;
  title: string;
  folderId: string | null;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
  sources: UploadedSource[];
}

export interface ChatFolder {
  id: string;
  name: string;
  isOpen: boolean;
  createdAt: string;
}

export interface UploadedSource {
  id: string;
  name: string;
  size: number;
  uploadedAt: string;
  preview: string;
}

function newSession(folderId: string | null = null): ChatSession {
  return {
    id: `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: 'New Chat',
    folderId,
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sources: [],
  };
}

function newFolder(name: string): ChatFolder {
  return {
    id: `folder_${Date.now()}`,
    name,
    isOpen: true,
    createdAt: new Date().toISOString(),
  };
}

function loadState<T>(key: string, fallback: T): T {
  try {
    const s = localStorage.getItem(key);
    return s ? JSON.parse(s) : fallback;
  } catch { return fallback; }
}

function saveState(key: string, val: unknown) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

// Derive a smart title from first user message
function deriveChatTitle(messages: ChatMessage[]): string {
  const first = messages.find(m => m.sender === 'user');
  if (!first) return 'New Chat';
  const t = first.text.trim();
  return t.length > 40 ? t.slice(0, 38) + '…' : t;
}

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [strategy] = useState<ChunkingStrategy>('metadata_aware');
  const [responseStyle] = useState<string>('concise');
  const [topK] = useState<number>(4);
  const [datasetStats, setDatasetStats] = useState<DatasetStats | null>(null);
  const [streamingAnswer, setStreamingAnswer] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentResult, setCurrentResult] = useState<PipelineExecutionResult | null>(null);
  const [targetLanguage, setTargetLanguage] = useState('unknown'); // lifted from ChatGPTView

  // --- Chat Sessions ---
  const [sessions, setSessions] = useState<ChatSession[]>(() =>
    loadState('vrag_sessions', [])
  );
  const [folders, setFolders] = useState<ChatFolder[]>(() =>
    loadState('vrag_folders', [])
  );
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() =>
    loadState('vrag_active_session', null)
  );

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [newFolderMode, setNewFolderMode] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  // Source upload per session
  const [uploadingForSession, setUploadingForSession] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active session derived
  const activeSession = sessions.find(s => s.id === activeSessionId) || null;
  const messages = activeSession?.messages || [];

  // Persist on change
  useEffect(() => { saveState('vrag_sessions', sessions); }, [sessions]);
  useEffect(() => { saveState('vrag_folders', folders); }, [folders]);
  useEffect(() => { saveState('vrag_active_session', activeSessionId); }, [activeSessionId]);

  useEffect(() => {
    fetch('/api/dataset/stats').then(r => r.ok ? r.json() : null).then(d => {
      if (d) setDatasetStats(d);
    }).catch(() => {});
  }, []);

  // Auto-focus edit inputs
  useEffect(() => {
    if (editingId) editInputRef.current?.focus();
  }, [editingId]);
  useEffect(() => {
    if (newFolderMode) folderInputRef.current?.focus();
  }, [newFolderMode]);

  // Ensure there's always an active session
  useEffect(() => {
    if (sessions.length === 0) {
      const s = newSession();
      setSessions([s]);
      setActiveSessionId(s.id);
    } else if (!activeSessionId || !sessions.find(s => s.id === activeSessionId)) {
      setActiveSessionId(sessions[0].id);
    }
  }, [sessions, activeSessionId]);

  // --- Session CRUD ---
  const createSession = (folderId: string | null = null) => {
    const s = newSession(folderId);
    setSessions(prev => [s, ...prev]);
    setActiveSessionId(s.id);
  };

  const deleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) {
      const remaining = sessions.filter(s => s.id !== id);
      setActiveSessionId(remaining[0]?.id || null);
    }
  };

  const startRename = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditingValue(currentTitle);
  };

  const commitRename = () => {
    if (!editingId) return;
    const val = editingValue.trim();
    if (val) {
      setSessions(prev => prev.map(s =>
        s.id === editingId ? { ...s, title: val } : s
      ));
    }
    setEditingId(null);
  };

  // --- Folder CRUD ---
  const createFolder = () => {
    const name = newFolderName.trim();
    if (!name) { setNewFolderMode(false); return; }
    const f = newFolder(name);
    setFolders(prev => [f, ...prev]);
    setNewFolderMode(false);
    setNewFolderName('');
  };

  const deleteFolder = (id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id));
    // Move chats out of folder
    setSessions(prev => prev.map(s => s.folderId === id ? { ...s, folderId: null } : s));
  };

  const toggleFolder = (id: string) => {
    setFolders(prev => prev.map(f => f.id === id ? { ...f, isOpen: !f.isOpen } : f));
  };

  // --- Source CRUD ---
  const handleSourceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadingForSession) return;
    const text = await file.text();
    const preview = text.slice(0, 300);
    const source: UploadedSource = {
      id: `src_${Date.now()}`,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toISOString(),
      preview,
    };
    setSessions(prev => prev.map(s =>
      s.id === uploadingForSession ? { ...s, sources: [...s.sources, source] } : s
    ));
    // Upload to server RAG index so the content is searchable
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      await fetch('/api/dataset/upload', { method: 'POST', body: fd });
    } catch {}
    setUploadingForSession(null);
    e.target.value = '';
  };

  const removeSource = (sessionId: string, sourceId: string) => {
    setSessions(prev => prev.map(s =>
      s.id === sessionId ? { ...s, sources: s.sources.filter(src => src.id !== sourceId) } : s
    ));
  };

  // --- Query Execution ---
  const handleExecuteQuery = async (queryText: string, sttDurationMs = 0) => {
    if (!queryText.trim() || isLoading || !activeSessionId) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: queryText.trim(),
      timestamp: new Date().toISOString(),
      isSpoken: sttDurationMs > 0,
      sttDurationMs,
    };

    // Build extra context from session sources to inject into the query
    const sessionSources = activeSession?.sources || [];
    const sourceContext = sessionSources.length > 0
      ? sessionSources.map(s => `[Source: ${s.name}]\n${s.preview}`).join('\n\n')
      : '';
    const enrichedQuery = sourceContext
      ? `${queryText.trim()}\n\n[Additional context from uploaded sources:]\n${sourceContext}`
      : queryText.trim();

    setSessions(prev => prev.map(s => {
      if (s.id !== activeSessionId) return s;
      const newMessages = [...s.messages, userMsg];
      return {
        ...s,
        messages: newMessages,
        updatedAt: new Date().toISOString(),
        title: s.title === 'New Chat' ? deriveChatTitle(newMessages) : s.title,
      };
    }));

    setIsLoading(true);
    setIsStreaming(true);
    setStreamingAnswer('');
    setCurrentResult(null);

    try {
      const response = await fetch('/api/rag/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: enrichedQuery,
          strategy,
          topK,
          sttDurationMs,
          responseStyle,
          responseLang: targetLanguage,
          // Send last 10 messages as conversation history for context
          conversationHistory: (activeSession?.messages || [])
            .slice(-10)
            .map(m => ({ role: m.sender === 'user' ? 'user' : 'assistant', content: m.text })),
        }),
      });

      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulatedText = '';
      let finalResult: PipelineExecutionResult | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const block of lines) {
          const eventMatch = block.match(/event:\s*(\w+)/);
          const dataMatch = block.match(/data:\s*(.*)/s);
          if (!eventMatch || !dataMatch) continue;
          try {
            const data = JSON.parse(dataMatch[1]);
            if (eventMatch[1] === 'token') {
              accumulatedText += data.text || '';
              setStreamingAnswer(accumulatedText);
            } else if (eventMatch[1] === 'complete') {
              finalResult = data as PipelineExecutionResult;
              setCurrentResult(finalResult);
              setStreamingAnswer(finalResult.answer);
            } else if (eventMatch[1] === 'error') {
              accumulatedText += `\n\n[Error: ${data.error}]`;
              setStreamingAnswer(accumulatedText);
            }
          } catch {}
        }
      }

      const assistantMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        sender: 'assistant',
        text: finalResult?.answer || accumulatedText || 'No response generated.',
        timestamp: new Date().toISOString(),
        result: finalResult || undefined,
      };

      setSessions(prev => prev.map(s =>
        s.id === activeSessionId
          ? { ...s, messages: [...s.messages, assistantMsg], updatedAt: new Date().toISOString() }
          : s
      ));
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err_${Date.now()}`,
        sender: 'assistant',
        text: `Pipeline error: ${err.message}`,
        timestamp: new Date().toISOString(),
      };
      setSessions(prev => prev.map(s =>
        s.id === activeSessionId ? { ...s, messages: [...s.messages, errorMsg] } : s
      ));
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingAnswer('');
    }
  };

  if (!isLoaded) return <LoadingScreen onComplete={() => setIsLoaded(true)} />;

  // Sessions without a folder
  const rootSessions = sessions.filter(s => !s.folderId);

  const renderSessionItem = (s: ChatSession) => {
    const isActive = s.id === activeSessionId;
    const isEditing = editingId === s.id;

    return (
      <div
        key={s.id}
        className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-pointer transition-all text-sm ${
          isActive ? 'bg-[#003d2b] text-white' : 'text-[#1a4731] hover:bg-[#003d2b]/8'
        }`}
        onClick={() => !isEditing && setActiveSessionId(s.id)}
      >
        <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-[#d4af37]' : 'text-[#1a4731]/60'}`} />

        {isEditing ? (
          <input
            ref={editInputRef}
            value={editingValue}
            onChange={e => setEditingValue(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditingId(null); }}
            onBlur={commitRename}
            className="flex-1 bg-white/20 text-white text-xs rounded px-1 py-0.5 outline-none border border-[#d4af37]/40"
            onClick={e => e.stopPropagation()}
          />
        ) : (
          <span className="flex-1 truncate text-xs font-medium">{s.title}</span>
        )}

        {/* Action buttons - show on hover */}
        {!isEditing && (
          <div className={`flex items-center gap-0.5 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} transition-opacity`}>
            <button
              title="Add source"
              onClick={e => { e.stopPropagation(); setUploadingForSession(s.id); fileInputRef.current?.click(); }}
              className={`p-0.5 rounded hover:bg-white/20 ${isActive ? 'text-white/70' : 'text-[#1a4731]/60'}`}
            >
              <Upload className="w-3 h-3" />
            </button>
            <button
              title="Rename"
              onClick={e => { e.stopPropagation(); startRename(s.id, s.title); }}
              className={`p-0.5 rounded hover:bg-white/20 ${isActive ? 'text-white/70' : 'text-[#1a4731]/60'}`}
            >
              <Pencil className="w-3 h-3" />
            </button>
            <button
              title="Delete"
              onClick={e => { e.stopPropagation(); deleteSession(s.id); }}
              className={`p-0.5 rounded hover:bg-red-500/30 ${isActive ? 'text-white/70' : 'text-[#1a4731]/60'}`}
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Source count badge */}
        {s.sources.length > 0 && !isEditing && (
          <span className={`text-[9px] px-1 rounded-full font-bold shrink-0 ${
            isActive ? 'bg-[#d4af37]/30 text-[#d4af37]' : 'bg-[#003d2b]/10 text-[#003d2b]'
          }`}>
            {s.sources.length} src
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex font-sans" style={{ background: 'linear-gradient(135deg, #012a1a 0%, #003d2b 40%, #01200f 100%)' }}>

      {/* ── Sidebar ── */}
      <div className="w-64 shrink-0 flex flex-col border-r border-[#d4af37]/10 bg-black/20 backdrop-blur-sm">
        
        {/* Logo */}
        <div className="px-4 pt-4 pb-3 border-b border-[#d4af37]/10">
          <div className="flex items-center gap-2.5">
            <img src="/avatar.jpg" className="w-8 h-8 rounded-lg border border-[#d4af37]/40" alt="Avatar" />
            <div>
              <div className="text-[11px] font-black tracking-widest text-[#d4af37] uppercase">HGOA SOC</div>
              <div className="text-[9px] text-white/30 font-mono">Voice RAG Pipeline</div>
            </div>
          </div>
        </div>

        {/* New Chat + New Folder buttons */}
        <div className="px-3 pt-3 pb-2 flex gap-2">
          <button
            onClick={() => createSession()}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#d4af37] hover:bg-[#c9a227] text-[#012a1a] text-xs font-bold transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Chat
          </button>
          <button
            onClick={() => { setNewFolderMode(true); setNewFolderName(''); }}
            title="New Folder"
            className="px-2.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 text-white/70 transition-all border border-white/10"
          >
            <FolderPlus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* New Folder Input */}
        {newFolderMode && (
          <div className="px-3 pb-2 flex items-center gap-1">
            <input
              ref={folderInputRef}
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') createFolder(); if (e.key === 'Escape') setNewFolderMode(false); }}
              placeholder="Folder name…"
              className="flex-1 bg-white/10 text-white text-xs rounded-lg px-2.5 py-1.5 outline-none border border-[#d4af37]/30 placeholder-white/30"
            />
            <button onClick={createFolder} className="p-1.5 rounded-lg bg-[#d4af37] text-[#012a1a]"><Check className="w-3 h-3" /></button>
            <button onClick={() => setNewFolderMode(false)} className="p-1.5 rounded-lg bg-white/10 text-white/60"><X className="w-3 h-3" /></button>
          </div>
        )}

        {/* Scrollable Session List */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5 text-sm">

          {/* Folders + their sessions */}
          {folders.map(folder => {
            const folderSessions = sessions.filter(s => s.folderId === folder.id);
            return (
              <div key={folder.id}>
                {/* Folder row */}
                <div className="group flex items-center gap-1.5 px-2 py-1.5 rounded-lg cursor-pointer text-[#d4af37]/80 hover:text-[#d4af37] hover:bg-[#d4af37]/8 transition-all"
                  onClick={() => toggleFolder(folder.id)}
                >
                  {folder.isOpen
                    ? <><FolderOpen className="w-3.5 h-3.5 shrink-0" /><ChevronDown className="w-3 h-3 shrink-0" /></>
                    : <><Folder className="w-3.5 h-3.5 shrink-0" /><ChevronRight className="w-3 h-3 shrink-0" /></>
                  }
                  <span className="flex-1 text-xs font-semibold truncate">{folder.name}</span>
                  <span className="text-[9px] text-white/30">{folderSessions.length}</span>
                  <button
                    title="New chat in folder"
                    onClick={e => { e.stopPropagation(); createSession(folder.id); }}
                    className="p-0.5 opacity-0 group-hover:opacity-100 rounded hover:bg-white/20 text-white/50 transition-opacity"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                  <button
                    title="Delete folder"
                    onClick={e => { e.stopPropagation(); deleteFolder(folder.id); }}
                    className="p-0.5 opacity-0 group-hover:opacity-100 rounded hover:bg-red-500/30 text-white/50 transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                {/* Folder contents */}
                {folder.isOpen && (
                  <div className="ml-3 border-l border-[#d4af37]/10 pl-2 space-y-0.5 mt-0.5">
                    {folderSessions.length === 0 && (
                      <div className="text-[10px] text-white/20 px-2 py-1 italic">Empty folder</div>
                    )}
                    {folderSessions.map(renderSessionItem)}
                  </div>
                )}
              </div>
            );
          })}

          {/* Divider between folders and root sessions */}
          {folders.length > 0 && rootSessions.length > 0 && (
            <div className="h-px bg-white/10 mx-2 my-1" />
          )}

          {/* Root (no-folder) sessions */}
          {rootSessions.map(renderSessionItem)}
        </div>

        {/* Bottom: DB note */}
        <div className="px-4 py-3 border-t border-[#d4af37]/10 text-[10px] text-white/30 font-mono">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Database className="w-3 h-3 text-[#d4af37]/50" />
            <span className="text-[#d4af37]/50 font-bold">In-Process Vector Store</span>
          </div>
          <span>ONNX embeddings · 4 strategies · {datasetStats?.chunksByStrategy ? Object.values(datasetStats.chunksByStrategy).reduce((a, b) => a + b, 0) : '—'} chunks</span>
        </div>
      </div>

      {/* ── Main Chat Area ── */}
      <main
        className="flex-1 flex flex-col h-screen overflow-hidden relative"
        style={{ backgroundImage: "url('/bg.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
        <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden max-w-4xl mx-auto w-full p-4 sm:p-6">
          <ChatGPTView
            messages={messages}
            streamingMessage={streamingAnswer}
            isStreaming={isStreaming}
            isLoading={isLoading}
            currentResult={currentResult}
            onSendMessage={(txt, sttMs) => handleExecuteQuery(txt, sttMs)}
            sampleQueries={datasetStats?.sampleQueries || []}
            onSelectSample={(txt) => handleExecuteQuery(txt, 0)}
            sessionTitle={activeSession?.title || 'New Chat'}
            sessionSources={activeSession?.sources || []}
            onUploadSource={() => { setUploadingForSession(activeSessionId); fileInputRef.current?.click(); }}
            onRemoveSource={(sourceId) => removeSource(activeSessionId!, sourceId)}
            targetLanguage={targetLanguage}
            onLanguageChange={setTargetLanguage}
          />
        </div>
      </main>

      {/* Hidden file input for source uploads */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.md,.pdf,.csv,.json"
        className="hidden"
        onChange={handleSourceUpload}
      />
    </div>
  );
}
