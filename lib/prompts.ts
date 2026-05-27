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

Rules:
- Return JSON only. Do not add markdown, code fences, or commentary.
- Use normal JSON double quotes for every key and string value.
- Do not use quotation marks inside any string value.
- When referring to the vocabulary item inside a value, write it plainly without quotes.
- Bad: "Use "inept" when someone lacks skill."
- Good: "Use inept when someone lacks skill."
- Keep it warm, clear, concise, and not academic.`;
}

export function buildChatGPTPrompt(term: string): string {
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

Rules:
- Return JSON only. Do not add markdown, code fences, or commentary.
- Use normal JSON double quotes for every key and string value.
- Do not use quotation marks inside any string value.
- When referring to the vocabulary item inside a value, write it plainly without quotes.
- Bad: "Use "inept" when someone lacks skill."
- Good: "Use inept when someone lacks skill."
- Keep it warm, clear, concise, and not academic.`;
}

export function buildChatGPTUrl(term: string): string {
  const prompt = buildChatGPTPrompt(term);
  return `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`;
}
