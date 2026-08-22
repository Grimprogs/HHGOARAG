const content = "<think> Thinking Process:\\nAnalyze the Request:";
const filtered = content.replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
console.log("Original:", content);
console.log("Filtered:", filtered);
