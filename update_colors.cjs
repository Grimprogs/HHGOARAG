const fs = require('fs');

let content = fs.readFileSync('src/components/ChatGPTView.tsx', 'utf8');

// Replacements
content = content.replace(/#B85D38/g, '#facc15'); // Yellow 400
content = content.replace(/bg-\[#B85D38\]/g, 'bg-yellow-400');
content = content.replace(/text-\[#B85D38\]/g, 'text-yellow-400');
content = content.replace(/border-\[#B85D38\]/g, 'border-yellow-400');
content = content.replace(/#9A4222/g, '#eab308'); // Yellow 500
content = content.replace(/#FAF7F2/g, '#171717'); // Neutral 900
content = content.replace(/#FFFFFF/g, '#0a0a0a'); // Neutral 950
content = content.replace(/#E7E2D8/g, '#262626'); // Neutral 800
content = content.replace(/#EAE5DB/g, '#262626');
content = content.replace(/#1C1917/g, '#f5f5f5'); // Neutral 100
content = content.replace(/#78716C/g, '#a3a3a3'); // Neutral 400
content = content.replace(/#57534E/g, '#d4d4d4'); // Neutral 300
content = content.replace(/#FAF4ED/g, '#1f2937'); // Gray 800
content = content.replace(/#E8D9C8/g, '#374151'); // Gray 700

// Change Header Avatar
content = content.replace(
  /<div className="w-8 h-8 rounded-lg bg-\[#facc15\] flex items-center justify-center font-brand font-bold text-white text-xs shadow-sm">\s*H\s*<\/div>/g,
  '<img src="/avatar.jpg" className="w-8 h-8 rounded-lg object-cover border border-yellow-400 shadow-[0_0_8px_#facc15]" alt="Avatar" />'
);

// Change Header Title
content = content.replace(/Heritage Conversational Concierge/g, 'HH GOA 2026 AI');

// Change Assistant Bubble Avatar
content = content.replace(
  /<div className="w-8 h-8 rounded-lg bg-\[#1f2937\] border border-\[#374151\] text-\[#facc15\] flex items-center justify-center shrink-0 mt-1 shadow-sm">\s*<Bot className="w-4 h-4" \/>\s*<\/div>/g,
  '<img src="/avatar.jpg" className="w-8 h-8 rounded-lg object-cover border border-[#374151] shrink-0 mt-1 shadow-sm" alt="Assistant" />'
);

// Streaming Bubble Avatar
content = content.replace(
  /<div className="w-8 h-8 rounded-lg bg-\[#1f2937\] border border-\[#374151\] text-\[#facc15\] flex items-center justify-center shrink-0 mt-1 shadow-sm">\s*<Bot className="w-4 h-4 animate-spin" \/>\s*<\/div>/g,
  '<div className="relative shrink-0 mt-1"><img src="/avatar.jpg" className="w-8 h-8 rounded-lg object-cover border border-yellow-400 shadow-[0_0_10px_#facc15]" alt="Assistant" /><div className="absolute inset-0 bg-yellow-400/20 animate-pulse rounded-lg"></div></div>'
);

// Container bg
content = content.replace(/bg-\[#0a0a0a\] border border-\[#262626\]/g, 'bg-black/90 backdrop-blur-md border border-[#262626]/50');

// User Text Bubble
content = content.replace(/bg-\[#facc15\] text-white/g, 'bg-yellow-400 text-black font-medium shadow-[0_0_15px_rgba(250,204,21,0.2)]');

fs.writeFileSync('src/components/ChatGPTView.tsx', content);
console.log('Successfully updated ChatGPTView.tsx');
