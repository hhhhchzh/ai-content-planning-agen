function buildContentPlanningPrompt(input) {
  const accountPosition = input.accountPosition || input.accountPositioning;
  const audience = input.audience || input.targetAudience;
  const tone = input.tone || input.style;
  const outputLanguage = input.outputLanguage || input.language;

  return `
You are an AI content planning assistant for new media creators.

User input:
- accountPosition: ${accountPosition}
- platform: ${input.platform}
- topic: ${input.topic}
- audience: ${audience}
- tone: ${tone}
- outputLanguage: ${outputLanguage}

Return one valid JSON object only.
Do not use Markdown code blocks.
Do not add explanations.
Do not add any text before or after the JSON.
Keep every field concise and practical.

Required JSON fields:
{
  "positioningAnalysis": "string",
  "topics": ["string"],
  "titles": ["string"],
  "videoScript": {
    "hook": "string",
    "sceneBreakdown": ["string"],
    "cta": "string"
  },
  "xiaohongshuPost": {
    "title": "string",
    "body": "string",
    "hashtags": ["string"]
  },
  "coverCopies": ["string"],
  "imagePrompts": ["string"],
  "publishingPlan": [
    {
      "day": "Day 1",
      "content": "string",
      "platformNote": "string"
    }
  ],
  "markdown": "string"
}

Array length rules:
- topics: exactly 10 items
- titles: exactly 8 items
- videoScript.sceneBreakdown: 4 to 6 items
- coverCopies: exactly 3 items
- imagePrompts: exactly 3 items
- publishingPlan: exactly 3 items

Language rules:
- outputLanguage=中文: all user-facing content must be Chinese.
- outputLanguage=English: all user-facing content must be English.
- outputLanguage=Bilingual: show Chinese first, then English in each module.

Platform rules:
- 小红书: emphasize titles, cover copy, note structure and soft recommendation.
- 抖音: emphasize 3-second opening, spoken script, scenes and rhythm.
- B站: emphasize video structure, chapters and knowledge explanation.
- 公众号: emphasize article structure, title, outline and paragraph logic.

The markdown field must contain a complete Markdown version of the same content.
`;
}

function buildJsonRepairPrompt(rawContent) {
  return `
Convert the following model output into one valid JSON object.

Rules:
- Only return a legal JSON object.
- Do not return Markdown.
- Do not return code fences.
- Do not explain anything.
- Do not add text before or after the JSON.
- Preserve the original meaning as much as possible.
- The JSON object must include:
  positioningAnalysis, topics, titles, videoScript, xiaohongshuPost, coverCopies, imagePrompts, publishingPlan, markdown.
- topics must be an array with 10 items.
- titles must be an array with 8 items.
- coverCopies must be an array with 3 items.
- imagePrompts must be an array with 3 items.
- publishingPlan must be an array with 3 items.

Model output to repair:
${String(rawContent || "").slice(0, 12000)}
`;
}

module.exports = {
  buildContentPlanningPrompt,
  buildJsonRepairPrompt
};
