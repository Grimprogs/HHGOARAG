const fs = require('fs');

let content = fs.readFileSync('src/components/ChatGPTView.tsx', 'utf8');

// Container bg
content = content.replace(/bg-black\/90 backdrop-blur-md border border-\[#262626\]\/50/g, 'bg-white/95 backdrop-blur-md border border-[#1a4731]/20 shadow-2xl');

// App Header bg
content = content.replace(/bg-\[#171717\] flex items-center justify-between/g, 'bg-white flex items-center justify-between');

// App Header text
content = content.replace(/HH GOA 2026 AI/g, 'HGOA SOC');

// Text Colors
content = content.replace(/text-\[#facc15\]/g, 'text-[#003d2b]');
content = content.replace(/text-yellow-400/g, 'text-[#003d2b]');
content = content.replace(/text-\[#f5f5f5\]/g, 'text-[#003d2b]');
content = content.replace(/text-\[#d4d4d4\]/g, 'text-[#1a4731]'); // lighter green
content = content.replace(/text-\[#a3a3a3\]/g, 'text-[#475569]'); // gray-600

// Background Colors
content = content.replace(/bg-\[#0a0a0a\]/g, 'bg-white');
content = content.replace(/bg-\[#171717\]/g, 'bg-[#f8fafc]');
content = content.replace(/bg-\[#1f2937\]/g, 'bg-[#f1f5f9]'); // Gray 800 -> Slate 100

// User Text Bubble
content = content.replace(/bg-yellow-400 text-black font-medium shadow-\[0_0_15px_rgba\(250,204,21,0\.2\)\]/g, 'bg-[#003d2b] text-white font-medium shadow-md');

// Borders
content = content.replace(/border-\[#262626\]/g, 'border-[#e2e8f0]');
content = content.replace(/border-\[#374151\]/g, 'border-[#cbd5e1]');
content = content.replace(/border-yellow-400/g, 'border-[#ffc107]');
content = content.replace(/shadow-\[0_0_10px_#facc15\]/g, 'shadow-[0_0_10px_rgba(255,193,7,0.5)]');

// Button logic
content = content.replace(/hover:bg-\[#eab308\]/g, 'hover:bg-[#1a4731]');
content = content.replace(/bg-yellow-400/g, 'bg-[#003d2b]');

// Ensure we don't have broken text colors in suggestions
content = content.replace(/text-\[#eab308\]/g, 'text-[#003d2b]');

// Assistant text styling
content = content.replace(/bg-\[#f8fafc\] border border-\[#e2e8f0\] rounded-2xl rounded-tl-sm/g, 'bg-[#f8fafc] border border-[#e2e8f0] rounded-2xl rounded-tl-sm shadow-sm');

// Top chat header border
content = content.replace(/border-b border-\[#e2e8f0\]/g, 'border-b border-[#e2e8f0]');

fs.writeFileSync('src/components/ChatGPTView.tsx', content);
console.log('Successfully updated ChatGPTView.tsx');
