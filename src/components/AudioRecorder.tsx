import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, Upload, Sparkles, AlertCircle, Loader2, Volume2, Globe } from 'lucide-react';

interface AudioRecorderProps {
  onTranscribeComplete: (transcript: string, sttDurationMs: number) => void;
  onSubmitQuery: (query: string, sttDurationMs?: number) => void;
  isLoading: boolean;
  sampleQueries: { text: string; category: string; expectedDoc: string }[];
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({
  onTranscribeComplete,
  onSubmitQuery,
  isLoading,
  sampleQueries,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [queryText, setQueryText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("unknown");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [sttError, setSttError] = useState<string | null>(null);
  const [sttStatusMessage, setSttStatusMessage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clean up timer and audio context on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserRef.current.getByteTimeDomainData(dataArray);

    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#B85D38';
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
    setSttStatusMessage(null);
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
      setSttError(`Could not access microphone: ${err.message}. Please check browser permissions.`);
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
    setSttStatusMessage("Transcribing audio via Sarvam AI STT (saarika:v2.5)...");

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
        setSttStatusMessage(null);
        setIsTranscribing(false);
        return;
      }

      const transcript = data.transcript || "";
      setQueryText(transcript);
      setSttStatusMessage(`Transcribed in ${data.latencyMs}ms (Sarvam STT)`);
      onTranscribeComplete(transcript, data.latencyMs);

      // Auto-trigger RAG pipeline
      if (transcript.trim()) {
        onSubmitQuery(transcript, data.latencyMs);
      }
    } catch (err: any) {
      console.error("STT request error:", err);
      setSttError(`Sarvam STT connection error: ${err.message}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleAudioUpload(file, file.name);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim() || isLoading || isTranscribing) return;
    setSttError(null);
    onSubmitQuery(queryText.trim(), 0);
  };

  const handleSampleClick = (sample: string) => {
    setQueryText(sample);
    setSttError(null);
    onSubmitQuery(sample, 0);
  };

  return (
    <div id="audio-recorder-section" className="bg-[#FFFFFF] border border-[#E7E2D8] rounded-2xl p-5 sm:p-6 shadow-sm">
      
      {/* Top Bar: Input Mode & Sarvam STT Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B85D38] animate-pulse"></span>
          <h2 className="text-xs font-bold text-[#1C1917] uppercase tracking-wider font-brand">
            Voice &amp; Conversational Query Console
          </h2>
          <span className="text-[11px] text-[#78716C] font-mono">
            (Sarvam Cloud STT • Hindi &amp; English)
          </span>
        </div>

        {/* Language selector for Sarvam STT */}
        <div className="flex items-center gap-2 text-xs">
          <Globe className="w-3.5 h-3.5 text-[#B85D38]" />
          <span className="text-[#78716C] uppercase tracking-wider text-[10px] font-bold">Language:</span>
          <select
            id="sarvam-lang-select"
            value={targetLanguage}
            onChange={(e) => setTargetLanguage(e.target.value)}
            disabled={isRecording || isTranscribing}
            className="bg-[#FAF7F2] border border-[#E7E2D8] rounded-lg px-2.5 py-1 text-[#1C1917] text-xs focus:outline-none focus:border-[#B85D38]"
          >
            <option value="unknown">Auto-detect (Multilingual)</option>
            <option value="en-IN">English (India)</option>
            <option value="hi-IN">Hindi (हिन्दी)</option>
            <option value="bn-IN">Bengali (বাংলা)</option>
            <option value="ta-IN">Tamil (தமிழ்)</option>
            <option value="te-IN">Telugu (తెలుగు)</option>
            <option value="mr-IN">Marathi (मराठी)</option>
          </select>
        </div>
      </div>

      {/* Main Interactive Mic & Form */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        
        {/* Big Mic Button & Audio Visualizer */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-5 bg-[#FAF7F2] rounded-xl border border-[#E7E2D8] text-center relative overflow-hidden">
          {/* Waveform Canvas */}
          <canvas
            ref={canvasRef}
            width={240}
            height={44}
            className={`w-full h-11 rounded-lg mb-3 ${isRecording ? 'opacity-100' : 'opacity-40'}`}
          />

          <div className="flex items-center gap-3.5">
            <button
              id="mic-record-btn"
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={isLoading || isTranscribing}
              className={`relative group h-16 w-16 rounded-full flex items-center justify-center font-bold transition-all transform active:scale-95 shadow-md ${
                isRecording
                  ? 'bg-rose-600 text-white shadow-rose-600/30 animate-pulse ring-4 ring-rose-500/30 border-2 border-rose-300'
                  : isTranscribing
                  ? 'bg-[#E7E2D8] text-[#78716C] cursor-not-allowed border border-[#D5CBBA]'
                  : 'bg-[#B85D38] text-[#FFFFFF] hover:bg-[#9A4222] shadow-[#B85D38]/20 hover:scale-105'
              }`}
              title={isRecording ? "Click to Stop & Transcribe" : "Click to Speak"}
            >
              {isRecording ? (
                <MicOff className="w-7 h-7" />
              ) : isTranscribing ? (
                <Loader2 className="w-7 h-7 animate-spin text-[#B85D38]" />
              ) : (
                <Mic className="w-7 h-7" />
              )}
            </button>

            {/* Audio File Upload fallback */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="audio/*"
              className="hidden"
            />
            <button
              id="upload-audio-btn"
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isRecording || isTranscribing || isLoading}
              className="p-2.5 rounded-full bg-[#FFFFFF] hover:bg-[#F2ECE1] border border-[#E7E2D8] text-[#78716C] hover:text-[#1C1917] transition-colors shadow-sm"
              title="Upload audio file (.wav, .webm, .mp3)"
            >
              <Upload className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2.5 text-xs">
            {isRecording ? (
              <span className="text-rose-600 font-mono font-bold flex items-center gap-1.5 justify-center">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></span>
                Listening ({recordingTime}s) - Tap to Transcribe
              </span>
            ) : isTranscribing ? (
              <span className="text-[#9A4222] font-semibold">Sarvam STT Transcribing...</span>
            ) : (
              <span className="text-[#78716C] font-medium">Tap microphone to speak</span>
            )}
          </div>
        </div>

        {/* Text Input & Live Transcript Box */}
        <div className="md:col-span-8 flex flex-col justify-between">
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-2 h-full">
            <div className="relative flex-1">
              <textarea
                id="query-text-input"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Ask any question or tap the mic to speak in Hindi/English..."
                rows={3}
                disabled={isRecording || isTranscribing}
                className="w-full h-full min-h-[100px] bg-[#FAF7F2] border border-[#E7E2D8] rounded-xl p-3.5 text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#B85D38] focus:ring-1 focus:ring-[#B85D38]/30 resize-none transition-all"
              />
              <div className="absolute right-3 bottom-3 flex items-center gap-2">
                <button
                  id="submit-query-btn"
                  type="submit"
                  disabled={!queryText.trim() || isLoading || isTranscribing || isRecording}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B85D38] hover:bg-[#9A4222] disabled:bg-[#E7E2D8] text-[#FFFFFF] disabled:text-[#A8A29E] text-xs font-bold shadow-sm transition-all active:scale-95"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Retrieving &amp; Generating...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Ask Concierge
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Status & Error Messaging */}
          {sttError && (
            <div id="stt-error-banner" className="mt-2.5 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">STT Notice:</p>
                <p>{sttError}</p>
              </div>
            </div>
          )}

          {sttStatusMessage && !sttError && (
            <div className="mt-2 text-xs text-[#9A4222] font-mono flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#B85D38]" />
              {sttStatusMessage}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
