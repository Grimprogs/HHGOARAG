import React, { useState, useRef, useEffect } from 'react';
import { TypewriterMarkdown } from './TypewriterMarkdown';
import { PipelineExecutionResult, ScoredChunk } from '../types';
import { 
  Send, Mic, MicOff, Volume2, VolumeX, Copy, Check, Sparkles, 
  Bot, User, ChevronDown, ChevronUp, Database, Zap, ShieldCheck, 
  AlertOctagon, Globe, Loader2, Upload, MessageSquare, ArrowRight, RotateCcw, FileText, X
} from 'lucide-react';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isSpoken?: boolean;
  sttDurationMs?: number;
  result?: PipelineExecutionResult;
  isStreaming?: boolean;
}

interface ChatGPTViewProps {
  messages: ChatMessage[];
  streamingMessage: string;
  isStreaming: boolean;
  isLoading: boolean;
  currentResult: PipelineExecutionResult | null;
  onSendMessage: (text: string, sttDurationMs?: number) => void;
  sampleQueries: { text: string; category: string; expectedDoc: string }[];
  onSelectSample: (text: string) => void;
  onNavigateToTelemetry?: () => void;
  sessionTitle?: string;
  sessionSources?: { id: string; name: string; size: number; uploadedAt: string; preview: string }[];
  onUploadSource?: () => void;
  onRemoveSource?: (sourceId: string) => void;
  targetLanguage?: string;
  onLanguageChange?: (lang: string) => void;
}

export const ChatGPTView: React.FC<ChatGPTViewProps> = ({
  messages,
  streamingMessage,
  isStreaming,
  isLoading,
  currentResult,
  onSendMessage,
  sampleQueries,
  onSelectSample,
  onNavigateToTelemetry,
  sessionTitle = 'New Chat',
  sessionSources = [],
  onUploadSource,
  onRemoveSource,
  targetLanguage = 'unknown',
  onLanguageChange,
}) => {
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [expandedSources, setExpandedSources] = useState<{ [key: string]: boolean }>({});

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Auto-scroll to bottom when messages change or streaming updates
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingMessage, isStreaming, isRecording]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSourceExpand = (id: string) => {
    setExpandedSources(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMessageId(id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  const handleSpeak = (id: string, text: string) => {
    if (playingAudioId === id) {
      window.speechSynthesis?.cancel();
      setPlayingAudioId(null);
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[#*`_\[\]()]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onend = () => setPlayingAudioId(null);
      utterance.onerror = () => setPlayingAudioId(null);

      setPlayingAudioId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteTimeDomainData(dataArray);

    ctx.fillStyle = '#171717';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#facc15';
    ctx.beginPath();

    const sliceWidth = (canvas.width * 1.0) / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      const v = dataArray[i] / 128.0;
      const y = (v * canvas.height) / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      x += sliceWidth;
    }

    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    animationFrameRef.current = requestAnimationFrame(drawWaveform);
  };

  const startRecording = async () => {
    setSttError(null);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;

      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      analyserRef.current = analyser;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close();
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await handleAudioUpload(audioBlob, "recording.webm");
      };

      mediaRecorder.start(250);
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      drawWaveform();
    } catch (err: any) {
      console.error("Microphone access error:", err);
      setSttError(`Could not access microphone: ${err.message}.`);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleAudioUpload = async (audioBlob: Blob, filename = "audio.webm") => {
    setIsTranscribing(true);
    setSttError(null);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, filename);
      formData.append('language', targetLanguage);

      const response = await fetch('/api/stt', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!data.success) {
        setSttError(data.error || data.warning || "Transcription failed.");
        setIsTranscribing(false);
        return;
      }

      const transcript = data.transcript || "";
      setInputText(transcript);

      // Auto-submit transcribed speech
      if (transcript.trim()) {
        onSendMessage(transcript, data.latencyMs);
        setInputText("");
      }
    } catch (err: any) {
      console.error("STT request error:", err);
      setSttError(`Sarvam STT error: ${err.message}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading || isStreaming || isTranscribing) return;
    onSendMessage(inputText.trim(), 0);
    setInputText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-96px)] min-h-[550px] max-w-4xl mx-auto w-full bg-white/95 backdrop-blur-md border border-[#1a4731]/20 shadow-2xl rounded-2xl overflow-hidden relative">
      
      {/* Top Chat Header */}
      <div className="px-5 py-3 border-b border-[#e2e8f0] bg-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/avatar.jpg" className="w-8 h-8 rounded-lg object-cover border border-[#ffc107] shadow-[0_0_8px_#facc15] shrink-0" alt="Avatar" />
          <div className="min-w-0">
            <h2 className="text-xs font-bold text-[#003d2b] truncate max-w-[180px]" title={sessionTitle}>
              {sessionTitle}
            </h2>
            <div className="flex items-center gap-1.5 text-[11px] text-[#475569] font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span>Online</span>
              <span>•</span>
              <span>In-Process Vector Store</span>
              <span>•</span>
              <span>Sarvam STT</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Sources badge */}
          {sessionSources.length > 0 && (
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#003d2b]/8 border border-[#003d2b]/15 text-[10px] font-bold text-[#003d2b]">
              <FileText className="w-3 h-3" />
              {sessionSources.length} source{sessionSources.length > 1 ? 's' : ''}
            </div>
          )}

          {/* Upload source button */}
          {onUploadSource && (
            <button
              onClick={onUploadSource}
              title="Add source document to this chat"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f8fafc] hover:bg-[#F2ECE1] border border-[#e2e8f0] text-[11px] font-semibold text-[#003d2b] transition-colors"
            >
              <Upload className="w-3 h-3" />
              Add Source
            </button>
          )}

          {/* Language selector — controls LLM response language */}
          <div className="flex items-center gap-1.5 text-xs">
            <Globe className="w-3.5 h-3.5 text-[#003d2b]" />
            <select
              value={targetLanguage}
              onChange={(e) => onLanguageChange?.(e.target.value)}
              disabled={isRecording || isTranscribing}
              className="bg-white/95 backdrop-blur-md border border-[#1a4731]/20 rounded-lg px-2 py-1 text-[#003d2b] text-[11px] focus:outline-none focus:border-[#facc15] cursor-pointer"
            >
              <option value="unknown">Auto-detect (match query lang)</option>
              <option value="en-IN">🇬🇧 English</option>
              <option value="hi-IN">🇮🇳 Hindi (हिन्दी)</option>
              <option value="bn-IN">Bengali (বাংলা)</option>
              <option value="ta-IN">Tamil (தமிழ்)</option>
              <option value="te-IN">Telugu (తెలుగు)</option>
              <option value="mr-IN">Marathi (मराठी)</option>
              <option value="gu-IN">Gujarati (ગુજરાતી)</option>
              <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Source chips bar — shown when session has uploaded sources */}
      {sessionSources.length > 0 && (
        <div className="px-4 py-1.5 border-b border-[#e2e8f0] bg-[#f0faf4] flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-bold text-[#003d2b] uppercase tracking-wider shrink-0 flex items-center gap-1">
            <FileText className="w-3 h-3" /> Sources:
          </span>
          {sessionSources.map(src => (
            <div key={src.id} className="flex items-center gap-1 px-2 py-0.5 bg-white border border-[#003d2b]/20 rounded-full text-[10px] text-[#003d2b] font-medium max-w-[160px]">
              <span className="truncate">{src.name}</span>
              {onRemoveSource && (
                <button
                  onClick={() => onRemoveSource(src.id)}
                  title={`Remove ${src.name}`}
                  className="ml-0.5 text-[#003d2b]/40 hover:text-red-500 transition-colors shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
          <span className="text-[9px] text-[#003d2b]/40 font-mono ml-auto">
            Active context for this chat
          </span>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        
        {/* Welcome Empty State if no messages */}
        {messages.length === 0 && !isStreaming && (
          <div className="py-8 sm:py-12 text-center max-w-lg mx-auto space-y-4 animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-[#f1f5f9] border border-[#cbd5e1] text-[#003d2b] flex items-center justify-center mx-auto shadow-sm">
              <Bot className="w-7 h-7" />
            </div>
            
            <div>
              <h3 className="text-xl font-serif-display font-bold text-[#003d2b]">
                How can I assist your inquiries today?
              </h3>
              <p className="text-xs text-[#1a4731] mt-1.5 leading-relaxed">
                Speak or type in English, Hindi, or multilingual dialects. I search in-process local neural vector indices and stream grounded factual answers with verifiable citations.
              </p>
            </div>

            {/* Quick Prompt Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left pt-2">
              <button
                onClick={() => onSelectSample("What are the main discoveries of ISRO Pragyan rover on the moon?")}
                className="p-3 rounded-xl bg-[#f8fafc] hover:bg-[#F2ECE1] border border-[#e2e8f0] text-left transition-all group"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#003d2b] font-mono">ISRO Space</div>
                <div className="text-xs font-semibold text-[#003d2b] mt-0.5 group-hover:text-[#003d2b]">
                  Pragyan Rover lunar discoveries
                </div>
              </button>

              <button
                onClick={() => onSelectSample("चंद्रयान-3 मिशन के मुख्य वैज्ञानिक उद्देश्य क्या हैं?")}
                className="p-3 rounded-xl bg-[#f8fafc] hover:bg-[#F2ECE1] border border-[#e2e8f0] text-left transition-all group"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#003d2b] font-mono">Hindi Voice</div>
                <div className="text-xs font-semibold text-[#003d2b] mt-0.5 group-hover:text-[#003d2b]">
                  चंद्रयान-3 के वैज्ञानिक उद्देश्य
                </div>
              </button>

              <button
                onClick={() => onSelectSample("What is quantum key distribution and how does BB84 protocol work?")}
                className="p-3 rounded-xl bg-[#f8fafc] hover:bg-[#F2ECE1] border border-[#e2e8f0] text-left transition-all group"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#003d2b] font-mono">Quantum Physics</div>
                <div className="text-xs font-semibold text-[#003d2b] mt-0.5 group-hover:text-[#003d2b]">
                  BB84 Quantum Key Distribution
                </div>
              </button>

              <button
                onClick={() => onSelectSample("What are the historical origins and architecture of heritage Goan estates?")}
                className="p-3 rounded-xl bg-[#f8fafc] hover:bg-[#F2ECE1] border border-[#e2e8f0] text-left transition-all group"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#003d2b] font-mono">Heritage Culture</div>
                <div className="text-xs font-semibold text-[#003d2b] mt-0.5 group-hover:text-[#003d2b]">
                  Portuguese-Goan Heritage Architecture
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Message Thread */}
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const isAssistant = msg.sender === 'assistant';
          const isPlayingThis = playingAudioId === msg.id;
          const isCopiedThis = copiedMessageId === msg.id;
          const isSourceExpanded = expandedSources[msg.id] || false;
          const result = msg.result;

          return (
            <div
              key={msg.id}
              className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {/* Assistant Avatar */}
              {isAssistant && (
                <img src="/avatar.jpg" className="w-8 h-8 rounded-lg object-cover border border-[#cbd5e1] shrink-0 mt-1 shadow-sm" alt="Assistant" />
              )}

              {/* Message Bubble Container */}
              <div className={`max-w-[85%] sm:max-w-[78%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                
                {/* User Bubble */}
                {isUser ? (
                  <div className="bg-[#003d2b] text-white font-medium shadow-md rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
                    <p className="text-[14px] leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    {msg.isSpoken && (
                      <div className="mt-1.5 pt-1 border-t border-white/20 text-[10px] font-mono text-white/80 flex items-center gap-1">
                        <Mic className="w-3 h-3" />
                        <span>Sarvam STT ({msg.sttDurationMs}ms)</span>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Assistant Bubble */
                  <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl rounded-tl-sm shadow-sm p-4 sm:p-5 shadow-sm w-full space-y-3">
                    
                    {/* Guardrail & Grounding Tag Bar */}
                    {result && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e2e8f0] text-[11px]">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] flex items-center gap-1 ${
                            result.outputGuardrail.passed
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}>
                            <ShieldCheck className="w-3 h-3 text-emerald-700" />
                            Grounding: {result.outputGuardrail.groundingScore}%
                          </span>

                          <span className="text-[#475569] font-mono text-[10px]">
                            {result.strategy}
                          </span>
                        </div>

                        {/* Latency Pill */}
                        <div className="flex items-center gap-1 text-[#15803D] font-mono font-bold text-[10px] bg-white px-2 py-0.5 rounded border border-[#e2e8f0]">
                          <Zap className="w-3 h-3 text-[#003d2b]" />
                          <span>{(result.timings.internal_pipeline_ms + result.timings.generation_ttft_ms).toFixed(2)}ms Response Delay</span>
                        </div>
                      </div>
                    )}

                    {/* Markdown Body with Typewriter Rendering */}
                    <TypewriterMarkdown
                      content={msg.text}
                      isStreaming={msg.isStreaming || false}
                    />

                    {/* Action Bar (Audio Listen, Copy, View Sources) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#e2e8f0] text-xs">
                      
                      <div className="flex items-center gap-2">
                        {/* Listen via Speech Synthesis */}
                        <button
                          onClick={() => handleSpeak(msg.id, msg.text)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                            isPlayingThis
                              ? 'bg-[#003d2b] text-white font-medium shadow-md border-[#eab308]'
                              : 'bg-white hover:bg-[#F2ECE1] text-[#44403C] border-[#e2e8f0]'
                          }`}
                          title={isPlayingThis ? "Stop Voice" : "Listen to answer"}
                        >
                          {isPlayingThis ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#003d2b]" />}
                          <span>{isPlayingThis ? "Stop" : "Listen"}</span>
                        </button>

                        {/* Copy button */}
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="p-1.5 rounded-lg bg-white hover:bg-[#F2ECE1] border border-[#e2e8f0] text-[#475569] hover:text-[#003d2b] transition-colors"
                          title="Copy Answer"
                        >
                          {isCopiedThis ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      {/* Expand Grounded Sources Button */}
                      {result && result.retrievedChunks.length > 0 && (
                        <button
                          onClick={() => toggleSourceExpand(msg.id)}
                          className="flex items-center gap-1 text-[11px] font-bold text-[#003d2b] hover:text-[#003d2b] transition-colors"
                        >
                          <Database className="w-3 h-3 text-[#003d2b]" />
                          <span>{result.retrievedChunks.length} Grounded Sources</span>
                          {isSourceExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>

                    {/* Expandable Grounded Source Citations Drawer */}
                    {isSourceExpanded && result && (
                      <div className="mt-3 pt-3 border-t border-[#e2e8f0] space-y-2.5 animate-in fade-in">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569] flex items-center justify-between">
                          <span>Verified In-Memory Passages:</span>
                          <span className="font-mono">Local Retrieval in {result.timings.retrieval_ms}ms</span>
                        </div>
                        {result.retrievedChunks.map((chunk, cIdx) => (
                          <div
                            key={chunk.id}
                            className="bg-white/95 backdrop-blur-md border border-[#1a4731]/20 shadow-2xl rounded-xl p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-bold text-[#003d2b] truncate">{chunk.docTitle}</span>
                              <span className="px-2 py-0.5 rounded-full bg-[#f1f5f9] text-[#003d2b] font-mono font-bold text-[10px]">
                                {(chunk.combinedScore * 100).toFixed(0)}% Match
                              </span>
                            </div>
                            <p className="text-[11px] text-[#1a4731] leading-relaxed line-clamp-3 font-sans">
                              {chunk.text}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                )}

              </div>

              {/* User Avatar */}
              {isUser && (
                <div className="w-8 h-8 rounded-lg bg-[#f8fafc] border border-[#e2e8f0] text-[#1a4731] flex items-center justify-center shrink-0 mt-1 shadow-sm">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Live Streaming Message Bubble */}
        {isStreaming && (
          <div className="flex gap-3.5 justify-start animate-in fade-in">
            <div className="relative shrink-0 mt-1"><img src="/avatar.jpg" className="w-8 h-8 rounded-lg object-cover border border-[#ffc107] shadow-[0_0_10px_rgba(255,193,7,0.5)]" alt="Assistant" /><div className="absolute inset-0 bg-[#003d2b]/20 animate-pulse rounded-lg"></div></div>
            <div className="max-w-[85%] sm:max-w-[78%] bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl rounded-tl-sm shadow-sm p-4 sm:p-5 shadow-sm w-full space-y-3">
              <div className="flex items-center gap-2 text-[11px] text-[#003d2b] font-mono">
                <span className="h-2 w-2 rounded-full bg-[#facc15] animate-ping"></span>
                <span>Streaming grounded response...</span>
              </div>
              <TypewriterMarkdown
                content={streamingMessage || "Analyzing question & retrieving local knowledge..."}
                isStreaming={true}
              />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Suggested Prompts Chips Bar */}
      <div className="px-4 py-2 border-t border-[#e2e8f0] bg-[#f8fafc]/90 flex items-center gap-2 overflow-x-auto text-xs no-scrollbar">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569] shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#003d2b]" /> Suggestions:
        </span>
        {sampleQueries.slice(0, 3).map((sq, idx) => (
          <button
            key={idx}
            onClick={() => onSelectSample(sq.text)}
            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#F2ECE1] border border-[#e2e8f0] text-[#44403C] hover:text-[#003d2b] font-medium text-[11px] shrink-0 transition-colors truncate max-w-xs"
          >
            {sq.text}
          </button>
        ))}
      </div>

      {/* Persistent ChatGPT-Style Bottom Input Console */}
      <div className="p-3 sm:p-4 bg-white border-t border-[#e2e8f0]">
        
        {/* Error / Status Alert */}
        {sttError && (
          <div className="mb-2 p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            {sttError}
          </div>
        )}

        {/* Active Mic Waveform Bar when Recording */}
        {isRecording && (
          <div className="mb-2.5 p-3 rounded-xl bg-[#f1f5f9] border border-[#cbd5e1] flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-600 animate-ping"></span>
              <span className="text-xs font-bold text-rose-700 font-mono">
                Listening ({recordingTime}s) - Speak your question now
              </span>
            </div>
            <canvas ref={canvasRef} width={180} height={28} className="w-36 h-7 rounded" />
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          
          {/* Main Input Textarea */}
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything or tap mic to speak in Hindi/English (Enter to send)..."
              rows={1}
              disabled={isRecording || isTranscribing || isStreaming}
              className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl py-3 pl-4 pr-12 text-sm text-[#003d2b] placeholder-[#A8A29E] focus:outline-none focus:border-[#facc15] focus:ring-1 focus:ring-[#facc15]/30 resize-none transition-all"
            />
          </div>

          {/* Voice Microphone Button */}
          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isStreaming || isTranscribing}
            className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 transition-all active:scale-95 shadow-sm ${
              isRecording
                ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/20'
                : isTranscribing
                ? 'bg-[#262626] text-[#475569]'
                : 'bg-[#f1f5f9] hover:bg-[#F2ECE1] border border-[#cbd5e1] text-[#003d2b]'
            }`}
            title={isRecording ? "Stop Recording & Transcribe" : "Voice Input (Sarvam STT)"}
          >
            {isRecording ? (
              <MicOff className="w-5 h-5" />
            ) : isTranscribing ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#003d2b]" />
            ) : (
              <Mic className="w-5 h-5" />
            )}
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={!inputText.trim() || isStreaming || isTranscribing || isRecording}
            className="h-11 w-11 rounded-xl bg-[#facc15] hover:bg-[#1a4731] disabled:bg-[#262626] text-white disabled:text-[#A8A29E] flex items-center justify-center shrink-0 transition-all active:scale-95 shadow-sm"
            title="Send Message"
          >
            {isStreaming ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>

        </form>

        {/* Micro Footer Note */}
        <div className="mt-2 text-center text-[10px] text-[#A8A29E] font-mono">
          Sub-200ms In-Process Retrieval &bull; Sarvam AI Speech-to-Text &bull; Verifiable Citations
        </div>

      </div>

    </div>
  );
};
