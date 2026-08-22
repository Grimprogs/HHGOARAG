import React, { useState, useEffect, useRef } from 'react';
import Markdown from 'react-markdown';

interface TypewriterMarkdownProps {
  content: string;
  isStreaming: boolean;
  onComplete?: () => void;
}

export const TypewriterMarkdown: React.FC<TypewriterMarkdownProps> = ({
  content,
  isStreaming,
  onComplete,
}) => {
  const [displayedText, setDisplayedText] = useState(content);
  const targetTextRef = useRef(content);
  targetTextRef.current = content;

  useEffect(() => {
    // Strip out <think> tags and anything inside them (even if unclosed)
    const filteredContent = content.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').trimStart();
    
    if (!isStreaming) {
      setDisplayedText(filteredContent);
      return;
    }

    setDisplayedText(filteredContent);
  }, [content, isStreaming]);

  return (
    <div className="prose max-w-none text-[#292524] text-[14px] leading-relaxed prose-p:my-2 prose-headings:my-3 prose-headings:font-serif-display prose-headings:text-[#1C1917] prose-strong:text-[#9A4222] prose-code:text-[#B85D38] prose-code:bg-[#FAF4ED] prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-pre:bg-[#292524] prose-pre:text-[#FAF7F2] font-sans">
      <Markdown>{displayedText}</Markdown>
      {isStreaming && (
        <span className="inline-block w-2 h-4 ml-0.5 bg-[#B85D38] animate-pulse align-middle" />
      )}
    </div>
  );
};
