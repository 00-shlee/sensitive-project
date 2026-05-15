# BACKEND.md — 백엔드 구현 가이드

> **담당 파일**: `server/index.js`, `server/routes/analyze.js`, `server/services/openai.js`, `server/services/supabase.js`  
> **기술**: Node.js 18 LTS + Express 4.x  
> **역할**: 프론트엔드 요청 수신 → OpenAI API 호출 → Supabase 저장 → 결과 반환

---

## 1. 환경 요구 사항

| 항목 | 버전 |
|------|------|
| Node.js | 18.x LTS 이상 |
| npm | 9.x 이상 |
| Express | ^4.18.0 |
| openai | ^4.0.0 (공식 SDK) |
| @supabase/supabase-js | ^2.0.0 |
| dotenv | ^16.0.0 |
| cors | ^2.8.5 |

---

## 2. 프로젝트 초기화

### 2.1 `package.json`

```json
{
  "name": "sentiment-analysis",
  "version": "1.0.0",
  "description": "감성 분석 서비스",
  "main": "server/index.js",
  "scripts": {
    "start": "node server/index.js",
    "dev": "node --watch server/index.js"
  },
  "dependencies": {
    "@supabase/supabase-js": "^2.39.0",
    "cors": "^2.8.5",
    "dotenv": "^16.4.0",
    "express": "^4.18.2",
    "openai": "^4.28.0"
  }
}
```

> ⚠️ `"dev"` 스크립트의 `--watch` 플래그는 Node.js 18.11.0 이상에서만 동작합니다. 그 미만 버전이라면 `nodemon`을 설치하여 사용하세요.

### 2.2 설치 명령어

```bash
npm install
```

---

## 3. 서버 진입점 (`server/index.js`)

```javascript
// server/index.js — 서버 진입점. Express 앱 초기화 및 미들웨어 설정.

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import analyzeRouter from './routes/analyze.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// 라우트
app.use('/api', analyzeRouter);

// 정적 파일 폴백 (SPA가 아니지만 안전 처리)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ 서버 실행 중: http://localhost:${PORT}`);
});
```

> `import` 문법을 사용하려면 `package.json`에 `"type": "module"` 을 추가하거나, 파일 확장자를 `.mjs`로 변경합니다.

---

## 4. 분석 라우트 (`server/routes/analyze.js`)

### 4.1 엔드포인트 명세

| 항목 | 내용 |
|------|------|
| 경로 | `POST /api/analyze` |
| Content-Type | `application/json` |
| 요청 바디 | `{ "text": "분석할 텍스트" }` |
| 성공 응답 | `200 OK` + 결과 JSON |
| 실패 응답 | 오류 상태 코드 + 메시지 JSON |

### 4.2 요청/응답 형식

**요청 (Request Body)**:
```json
{
  "text": "오늘 날씨가 정말 좋아서 기분이 최고야!"
}
```

**성공 응답 (200 OK)**:
```json
{
  "sentiment": "positive",
  "confidence": 92,
  "reason": "텍스트에 '기분이 최고야'와 같이 강한 긍정적 감정 표현이 포함되어 있으며, 날씨에 대한 만족감도 표현되어 있습니다."
}
```

**오류 응답 (예: 400 Bad Request)**:
```json
{
  "error": "text_required",
  "message": "분석할 텍스트가 필요합니다."
}
```

### 4.3 라우트 구현

```javascript
// server/routes/analyze.js — /api/analyze 엔드포인트 처리

import express from 'express';
import { analyzeSentiment } from '../services/openai.js';
import { saveAnalysisResult } from '../services/supabase.js';

const router = express.Router();

const MAX_TEXT_LENGTH = 1000;

router.post('/analyze', async (req, res) => {
  const { text } = req.body;

  // 1. 입력값 검증
  if (!text || typeof text !== 'string') {
    return res.status(400).json({
      error: 'text_required',
      message: '분석할 텍스트가 필요합니다.',
    });
  }

  const trimmedText = text.trim();
  if (trimmedText.length === 0) {
    return res.status(400).json({
      error: 'text_empty',
      message: '텍스트 내용을 입력해 주세요.',
    });
  }

  if (trimmedText.length > MAX_TEXT_LENGTH) {
    return res.status(422).json({
      error: 'text_too_long',
      message: `텍스트는 ${MAX_TEXT_LENGTH}자를 초과할 수 없습니다.`,
    });
  }

  // 2. OpenAI 감성 분석 요청
  let result;
  try {
    result = await analyzeSentiment(trimmedText);
  } catch (error) {
    console.error('[analyze] OpenAI 오류:', error.message);

    if (error.status === 429) {
      return res.status(429).json({
        error: 'rate_limit',
        message: '잠시 후 다시 시도해 주세요.',
      });
    }

    return res.status(500).json({
      error: 'openai_error',
      message: '분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
    });
  }

  // 3. Supabase 저장 (실패해도 응답에 영향 없음)
  saveAnalysisResult({ text: trimmedText, ...result }).catch((err) => {
    console.error('[analyze] Supabase 저장 실패:', err.message);
  });

  // 4. 결과 반환
  return res.status(200).json(result);
});

export default router;
```

---

## 5. OpenAI 서비스 (`server/services/openai.js`)

### 5.1 사용 모델
- **모델**: `gpt-4o-mini`
- **이유**: 빠른 응답, 낮은 비용, 간단한 분류 작업에 충분한 성능

### 5.2 프롬프트 전략

```javascript
// server/services/openai.js — OpenAI API 호출 및 응답 파싱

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
```

### 5.3 OpenAI API 키 발급 방법
1. [platform.openai.com](https://platform.openai.com) 회원가입
2. API Keys 메뉴 → Create new secret key
3. 발급된 키를 `.env` 파일에 `OPENAI_API_KEY=sk-...` 형태로 저장

---

## 6. 완료 기준 체크리스트

- [ ] `npm start` 실행 후 `http://localhost:3000` 접속 가능
- [ ] `POST /api/analyze` 에 올바른 텍스트 전송 시 `200` + JSON 응답
- [ ] 빈 텍스트 전송 시 `400` 응답
- [ ] 1001자 이상 텍스트 전송 시 `422` 응답
- [ ] OpenAI API 키 미설정 시 `500` 응답 (앱 크래시 없음)
- [ ] 콘솔에 API 키 또는 민감 정보가 출력되지 않음
- [ ] Supabase 저장 실패 시에도 분석 결과는 정상 반환

---

## 7. 로컬 테스트 방법

```bash
# 터미널에서 실행
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "오늘 정말 행복한 하루였어요!"}'

# 기대 응답:
# {"sentiment":"positive","confidence":95,"reason":"..."}
```
