import React, { useEffect, useState, useRef } from 'react';

const STAGES = [
  { label: 'Initializing neural embedding engine...', pct: 12 },
  { label: 'Loading MSMARCO-XI knowledge base...', pct: 28 },
  { label: 'Chunking corpus — fixed strategy...', pct: 42 },
  { label: 'Chunking corpus — semantic strategy...', pct: 55 },
  { label: 'Chunking corpus — metadata-aware...', pct: 67 },
  { label: 'Chunking corpus — hierarchical...', pct: 78 },
  { label: 'Precomputing vector embeddings...', pct: 88 },
  { label: 'Warming up Gemini Flash...', pct: 95 },
  { label: 'Ready.', pct: 100 },
];

export const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [glowPulse, setGlowPulse] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [logoVisible, setLogoVisible] = useState(false);
  const [avatarVisible, setAvatarVisible] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const doneRef = useRef(false);

  // Entrance sequence
  useEffect(() => {
    const t1 = setTimeout(() => setLogoVisible(true), 100);
    const t2 = setTimeout(() => setAvatarVisible(true), 600);
    const t3 = setTimeout(() => setBarVisible(true), 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Progress animation
  useEffect(() => {
    if (!barVisible) return;
    const interval = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          if (!doneRef.current) {
            doneRef.current = true;
            setTimeout(() => setFadeOut(true), 400);
            setTimeout(onComplete, 1100);
          }
          return 100;
        }
        // Accelerate slightly toward each stage boundary
        const nextStage = STAGES.find(s => s.pct > p);
        const step = nextStage && (nextStage.pct - p) < 4 ? 1 : 3;
        return Math.min(p + step, 100);
      });
    }, 80);
    return () => clearInterval(interval);
  }, [barVisible, onComplete]);

  // Sync stage label to progress
  useEffect(() => {
    const idx = STAGES.findIndex(s => progress <= s.pct);
    if (idx !== -1) setStageIndex(idx);
    if (progress > 0 && progress % 20 < 3) {
      setGlowPulse(true);
      setTimeout(() => setGlowPulse(false), 600);
    }
  }, [progress]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-700 ${fadeOut ? 'opacity-0' : 'opacity-100'}`}
      style={{ background: 'linear-gradient(135deg, #012a1a 0%, #003d2b 40%, #01200f 100%)' }}
    >
      {/* Radial ambient glow behind logo */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 60% 40% at 50% 38%, rgba(212,175,55,0.13) 0%, transparent 70%)',
          transition: 'opacity 0.6s',
          opacity: glowPulse ? 1 : 0.6,
        }}
      />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(rgba(212,175,55,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.6) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Particle dots */}
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: `${2 + (i % 3)}px`,
            height: `${2 + (i % 3)}px`,
            background: i % 3 === 0 ? '#d4af37' : i % 3 === 1 ? '#8bc34a' : '#ffffff',
            top: `${10 + (i * 7.2) % 80}%`,
            left: `${5 + (i * 8.3) % 90}%`,
            opacity: 0.25 + (i % 4) * 0.12,
            animation: `float-particle ${3 + (i % 4)}s ease-in-out ${i * 0.4}s infinite alternate`,
          }}
        />
      ))}

      <div className="relative z-10 flex flex-col items-center w-full max-w-lg px-8">

        {/* Logo — the hero of the screen */}
        <div
          className="relative mb-6"
          style={{
            transition: 'opacity 0.9s cubic-bezier(0.22,1,0.36,1), transform 0.9s cubic-bezier(0.22,1,0.36,1)',
            opacity: logoVisible ? 1 : 0,
            transform: logoVisible ? 'translateY(0) scale(1)' : 'translateY(32px) scale(0.92)',
          }}
        >
          {/* Gold shimmer ring behind logo */}
          <div
            className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{
              boxShadow: glowPulse
                ? '0 0 60px 18px rgba(212,175,55,0.25), 0 0 120px 40px rgba(212,175,55,0.10)'
                : '0 0 40px 10px rgba(212,175,55,0.12)',
              transition: 'box-shadow 0.6s ease',
              borderRadius: '24px',
            }}
          />
          <img
            src="/bg.jpg"
            alt="HGOA SOC"
            className="w-80 sm:w-96 rounded-2xl object-cover"
            style={{
              filter: 'drop-shadow(0 8px 32px rgba(0,0,0,0.6)) brightness(1.05) contrast(1.05)',
              border: '1px solid rgba(212,175,55,0.25)',
            }}
          />
        </div>

        {/* Avatar + tagline row */}
        <div
          className="flex items-center gap-4 mb-8"
          style={{
            transition: 'opacity 0.7s ease, transform 0.7s ease',
            opacity: avatarVisible ? 1 : 0,
            transform: avatarVisible ? 'translateY(0)' : 'translateY(16px)',
          }}
        >
          <img
            src="/avatar.jpg"
            alt="AI Assistant"
            className="w-12 h-12 rounded-full object-cover"
            style={{
              border: '2px solid rgba(212,175,55,0.6)',
              boxShadow: '0 0 16px rgba(212,175,55,0.3)',
            }}
          />
          <div className="text-left">
            <div className="text-[11px] uppercase tracking-[0.22em] font-bold text-[#d4af37] opacity-80">
              Voice-Enabled RAG Pipeline
            </div>
            <div className="text-[10px] text-white/40 font-mono tracking-wider mt-0.5">
              Sarvam STT · Gemini Flash · MSMARCO-XI
            </div>
          </div>
        </div>

        {/* Progress section */}
        <div
          className="w-full"
          style={{
            transition: 'opacity 0.6s ease, transform 0.6s ease',
            opacity: barVisible ? 1 : 0,
            transform: barVisible ? 'translateY(0)' : 'translateY(12px)',
          }}
        >
          {/* Stage label */}
          <div className="flex items-center justify-between mb-2.5">
            <span
              key={stageIndex}
              className="text-[11px] font-mono text-[#d4af37]/80 tracking-wide truncate"
              style={{ animation: 'fade-in-up 0.35s ease' }}
            >
              {STAGES[stageIndex]?.label}
            </span>
            <span className="text-[11px] font-mono text-white/50 ml-3 shrink-0">
              {progress}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="relative w-full h-2 bg-white/10 rounded-full overflow-hidden">
            {/* Animated shimmer track */}
            <div
              className="absolute inset-0 rounded-full"
              style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.04) 50%, transparent 100%)', animation: 'shimmer 2s linear infinite' }}
            />
            {/* Fill */}
            <div
              className="h-full rounded-full relative overflow-hidden"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #1a5c3f 0%, #d4af37 60%, #fde68a 100%)',
                transition: 'width 0.12s ease-out',
                boxShadow: '0 0 12px rgba(212,175,55,0.5)',
              }}
            >
              {/* Shimmer inside fill */}
              <div
                className="absolute inset-0"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.25) 50%, transparent 100%)',
                  animation: 'shimmer 1.5s linear infinite',
                }}
              />
            </div>
          </div>

          {/* Step dots */}
          <div className="flex justify-between mt-3">
            {STAGES.map((s, i) => (
              <div
                key={i}
                className="rounded-full transition-all duration-500"
                style={{
                  width: i === stageIndex ? '18px' : '6px',
                  height: '6px',
                  background: progress >= s.pct
                    ? '#d4af37'
                    : i === stageIndex
                    ? 'rgba(212,175,55,0.5)'
                    : 'rgba(255,255,255,0.12)',
                  boxShadow: progress >= s.pct ? '0 0 6px rgba(212,175,55,0.6)' : 'none',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom brand line */}
      <div
        className="absolute bottom-6 text-[10px] text-white/20 font-mono tracking-[0.2em] uppercase"
        style={{ transition: 'opacity 1s', opacity: barVisible ? 1 : 0 }}
      >
        HH Goa 2026 · Task 2
      </div>

      <style>{`
        @keyframes float-particle {
          from { transform: translateY(0px) scale(1); }
          to   { transform: translateY(-14px) scale(1.3); }
        }
        @keyframes shimmer {
          from { transform: translateX(-100%); }
          to   { transform: translateX(200%); }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};
