import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

const provider = process.env.AI_PROVIDER || 'openai';

// OpenAI クライアント
let openaiClient: OpenAI | null = null;
if (provider === 'openai' && process.env.OPENAI_API_KEY) {
  openaiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// Anthropic クライアント
let anthropicClient: Anthropic | null = null;
if (provider === 'anthropic' && process.env.ANTHROPIC_API_KEY) {
  anthropicClient = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
}

export interface CurriculumSection {
  title: string;
  durationMinutes: number;
  description: string;
  topics: string[];
}

export interface GeneratePlanInput {
  targetAudience: string;
  durationMinutes: number;
  goal: string;
  prohibitedTopics?: string;
  tone?: string;
}

export async function generateCurriculumPlan(
  input: GeneratePlanInput
): Promise<{ title: string; outline: CurriculumSection[] }> {
  const prompt = buildPrompt(input);

  if (provider === 'openai' && openaiClient) {
    return await generateWithOpenAI(prompt);
  } else if (provider === 'anthropic' && anthropicClient) {
    return await generateWithAnthropic(prompt);
  } else {
    throw new Error('AI provider not configured properly');
  }
}

function buildPrompt(input: GeneratePlanInput): string {
  return `あなたは教育設計の専門家です。以下の条件に基づいて、AIセミナーやワークショップのカリキュラム案を作成してください。

【条件】
- 対象者: ${input.targetAudience}
- 総時間: ${input.durationMinutes}分
- ゴール: ${input.goal}
${input.prohibitedTopics ? `- 禁止事項: ${input.prohibitedTopics}` : ''}
${input.tone ? `- トーン: ${input.tone}` : ''}

【出力形式】
JSONフォーマットで以下の構造で出力してください：
{
  "title": "カリキュラムのタイトル",
  "outline": [
    {
      "title": "セクション1のタイトル",
      "durationMinutes": 30,
      "description": "このセクションの概要",
      "topics": ["トピック1", "トピック2"]
    }
  ]
}

重要：
- セクションの合計時間は${input.durationMinutes}分以内にすること
- 各セクションは実践的で具体的な内容にすること
- JSON以外のテキストは含めないこと`;
}

async function generateWithOpenAI(
  prompt: string
): Promise<{ title: string; outline: CurriculumSection[] }> {
  if (!openaiClient) throw new Error('OpenAI client not initialized');

  const completion = await openaiClient.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'あなたは教育設計の専門家です。JSONフォーマットでのみ応答してください。',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error('No response from OpenAI');

  return JSON.parse(content);
}

async function generateWithAnthropic(
  prompt: string
): Promise<{ title: string; outline: CurriculumSection[] }> {
  if (!anthropicClient) throw new Error('Anthropic client not initialized');

  const message = await anthropicClient.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.7,
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response type');

  // JSONを抽出（マークダウンのコードブロックがある場合に対応）
  let jsonText = content.text.trim();
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) {
    jsonText = jsonMatch[1];
  }

  return JSON.parse(jsonText);
}
