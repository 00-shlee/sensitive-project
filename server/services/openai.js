/**
 * server/services/openai.js — OpenAI API 호출 및 응답 파싱
 */

import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `
당신은 텍스트 감성 분석 전문가입니다.
사용자가 입력한 텍스트를 분석하여 아래 JSON 형식으로만 응답하세요.
다른 설명이나 마크다운 없이 순수 JSON만 반환하세요.

응답 형식:
{
  "sentiment": "positive" | "negative" | "neutral",
  "confidence": 0~100 사이의 정수,
  "reason": "감성 판단 이유를 2~3문장으로 설명"
}

판단 기준:
- positive: 기쁨, 만족, 감사, 희망, 칭찬 등 긍정 감정
- negative: 슬픔, 분노, 불만, 실망, 비판 등 부정 감정  
- neutral: 감정 표현 없음, 사실 서술, 혼재된 감정
`;

export async function analyzeSentiment(text) {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    throw new Error('OpenAI API 키가 설정되지 않았습니다.');
  }

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    max_tokens: 300,
    temperature: 0.2,           // 일관성 높이기 위해 낮게 설정
    response_format: { type: 'json_object' },  // JSON 모드 활성화
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: text },
    ],
  });

  const rawContent = response.choices[0]?.message?.content;
  if (!rawContent) {
    throw new Error('OpenAI 응답이 비어 있습니다.');
  }

  // JSON 파싱 및 유효성 검사
  let parsed;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    throw new Error('OpenAI 응답을 파싱할 수 없습니다.');
  }

  return validateAndNormalize(parsed);
}

function validateAndNormalize(data) {
  const validSentiments = ['positive', 'negative', 'neutral'];

  return {
    sentiment: validSentiments.includes(data.sentiment) ? data.sentiment : 'neutral',
    confidence: typeof data.confidence === 'number'
      ? Math.min(100, Math.max(0, Math.round(data.confidence)))
      : null,
    reason: typeof data.reason === 'string' ? data.reason.trim() : null,
  };
}
