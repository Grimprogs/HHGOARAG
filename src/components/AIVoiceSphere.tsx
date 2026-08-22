import React, { useEffect, useRef } from 'react';
import './AIVoiceSphere.css';

export type SphereState = 'idle' | 'listening' | 'processing' | 'speaking';

interface AIVoiceSphereProps {
  state: SphereState;
  onClick?: () => void;
}

export function AIVoiceSphere({ state, onClick }: AIVoiceSphereProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Adjust video playback rate and effects based on the state
  useEffect(() => {
    if (videoRef.current) {
      switch (state) {
        case 'idle':
          videoRef.current.playbackRate = 0.8;
          break;
        case 'listening':
          videoRef.current.playbackRate = 1.0;
          break;
        case 'processing':
          videoRef.current.playbackRate = 2.0; // Spin fast while thinking
          break;
        case 'speaking':
          videoRef.current.playbackRate = 1.2;
          break;
      }
    }
  }, [state]);

  return (
    <div className="ai-sphere-container">
      <div 
        className={`ai-sphere-video-wrapper state-${state}`} 
        onClick={onClick}
        title={`Current State: ${state.toUpperCase()}`}
      >
        <video 
          ref={videoRef}
          src="/voice-sphere.mp4" 
          autoPlay 
          loop 
          muted 
          playsInline
          className="ai-sphere-video"
        />
        
        {/* We can overlay a subtle CSS glow based on state that blends with the video */}
        <div className="ai-sphere-glow-overlay"></div>
      </div>
    </div>
  );
}
