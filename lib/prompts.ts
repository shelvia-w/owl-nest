export function buildExplainPrompt(term: string): string {
  return `Explain this vocabulary item simply for a reader.

Text: "${term}"

Return only valid JSON:
{
  "term": string,
  "type": "word" | "expression",
  "simpleMeaning": string,
  "contextExplanation": string,
  "exampleSentence": string,
  "tone": string,
  "similarExpressions": string[],
  "memoryTip": string
}

Keep it warm, clear, concise, and not academic.`;
}

export function buildChatGPTPrompt(term: string): string {
  return `Explain this word or expression simply:

"${term}"

Give:
1. Simple meaning
2. Example sentence
3. Tone
4. Similar words or expressions
5. A short memory tip`;
}

export function buildChatGPTUrl(term: string): string {
  const prompt = buildChatGPTPrompt(term);
  return `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
}
