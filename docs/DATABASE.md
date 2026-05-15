# DATABASE.md — 데이터베이스 구현 가이드 (Supabase)

> **사용 서비스**: Supabase (PostgreSQL 기반 BaaS)  
> **담당 파일**: `server/services/supabase.js`  
> **역할**: 분석 결과를 데이터베이스에 저장하고 필요 시 조회

---

## 1. Supabase란?

Supabase는 Firebase의 오픈소스 대안으로, PostgreSQL 데이터베이스를 쉽게 사용할 수 있게 해주는 서비스입니다.

- 코드 없이 웹 대시보드에서 테이블을 만들 수 있습니다.
- 무료 플랜으로 이 프로젝트를 충분히 운영할 수 있습니다.
- SQL 지식 없이도 JavaScript SDK로 데이터를 저장·조회할 수 있습니다.

---

## 2. Supabase 프로젝트 생성 (최초 1회)

### 단계 1: 계정 생성
1. [supabase.com](https://supabase.com) 접속
2. "Start your project" 클릭 → GitHub 계정으로 로그인

### 단계 2: 새 프로젝트 생성
1. "New project" 클릭
2. Organization 선택 (처음이라면 자동 생성됨)
3. 아래 정보 입력:
   - **Project name**: `sentiment-analysis`
   - **Database Password**: 강력한 비밀번호 입력 (반드시 저장해 두세요)
   - **Region**: `Northeast Asia (Seoul)` 선택
4. "Create new project" 클릭 (생성까지 약 1~2분 소요)

### 단계 3: API 자격증명 확인
1. 프로젝트 생성 완료 후 좌측 메뉴 → **Settings** → **API**
2. 아래 두 값을 `.env` 파일에 저장:

```
SUPABASE_URL=https://xxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...  (anon public 키)
```

> ⚠️ `service_role` 키가 아닌 `anon public` 키를 사용합니다. `service_role` 키는 모든 권한을 가지므로 절대 노출하면 안 됩니다.

---

## 3. 테이블 스키마

### 3.1 `analyses` 테이블

| 컬럼명 | 타입 | 제약 | 설명 |
|--------|------|------|------|
| `id` | `uuid` | PK, DEFAULT `gen_random_uuid()` | 고유 식별자 |
| `text` | `text` | NOT NULL | 사용자가 입력한 원본 텍스트 |
| `sentiment` | `text` | NOT NULL, CHECK IN ('positive','negative','neutral') | 감성 분류 결과 |
| `confidence` | `integer` | NULL 허용, CHECK 0~100 | 신뢰도 백분율 |
| `reason` | `text` | NULL 허용 | AI 분석 이유 |
| `created_at` | `timestamptz` | DEFAULT `now()` | 분석 시각 |

### 3.2 SQL 생성 쿼리

Supabase 대시보드 → 좌측 메뉴 **SQL Editor** → "New query"에 아래 SQL을 붙여넣고 실행합니다.

```sql
-- analyses 테이블 생성
CREATE TABLE analyses (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  text        TEXT        NOT NULL,
  sentiment   TEXT        NOT NULL CHECK (sentiment IN ('positive', 'negative', 'neutral')),
  confidence  INTEGER     CHECK (confidence >= 0 AND confidence <= 100),
  reason      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 인덱스: 감성별 조회 성능 향상
CREATE INDEX idx_analyses_sentiment ON analyses (sentiment);

-- 인덱스: 시간순 조회 성능 향상
CREATE INDEX idx_analyses_created_at ON analyses (created_at DESC);

-- 테이블 설명 주석
COMMENT ON TABLE analyses IS '감성 분석 결과 저장 테이블';
COMMENT ON COLUMN analyses.text IS '사용자 입력 원본 텍스트';
COMMENT ON COLUMN analyses.sentiment IS 'positive | negative | neutral';
COMMENT ON COLUMN analyses.confidence IS '0~100 신뢰도 퍼센트';
```

### 3.3 Row Level Security (RLS) 설정

Supabase는 기본적으로 RLS가 활성화되어 있어 모든 읽기/쓰기가 차단됩니다.  
이 프로젝트에서는 **서버에서만 저장**하고 클라이언트 직접 접근을 차단합니다.

```sql
-- RLS 활성화 (이미 활성화되어 있다면 생략)
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

-- 모든 외부 접근 차단 (서버만 service_role로 접근)
-- 이 프로젝트에서는 anon 키로도 INSERT를 허용합니다
-- (실제 서비스라면 service_role 키 사용 권장)
CREATE POLICY "allow_insert" ON analyses
  FOR INSERT WITH CHECK (true);

-- 조회는 차단 (이력 조회 기능이 없으므로)
-- 필요 시 추후 정책 추가
```

> 💡 이 프로젝트는 v1에서 이력 조회 UI를 제공하지 않으므로, SELECT 정책은 생략합니다.

---

## 4. Supabase 서비스 구현 (`server/services/supabase.js`)

```javascript
// server/services/supabase.js — Supabase 클라이언트 초기화 및 데이터 저장 함수

import { createClient } from '@supabase/supabase-js';

// 환경 변수 검증
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

let supabase = null;

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
} else {
  console.warn('[supabase] 환경 변수가 없습니다. 저장 기능이 비활성화됩니다.');
}

/**
 * 감성 분석 결과를 Supabase에 저장합니다.
 * @param {Object} data
 * @param {string} data.text - 원본 텍스트
 * @param {string} data.sentiment - 'positive' | 'negative' | 'neutral'
 * @param {number|null} data.confidence - 0~100 신뢰도
 * @param {string|null} data.reason - 분석 이유
 * @returns {Promise<void>}
 */
export async function saveAnalysisResult({ text, sentiment, confidence, reason }) {
  if (!supabase) {
    console.warn('[supabase] 클라이언트가 초기화되지 않아 저장을 건너뜁니다.');
    return;
  }

  const { error } = await supabase
    .from('analyses')
    .insert({
      text,
      sentiment,
      confidence: confidence ?? null,
      reason: reason ?? null,
    });

  if (error) {
    // 오류를 throw하여 호출자(route)에서 catch하도록 함
    throw new Error(`Supabase insert 실패: ${error.message}`);
  }
}
```

---

## 5. 데이터 확인 방법

### 5.1 Supabase 대시보드에서 확인
1. Supabase 대시보드 → 좌측 메뉴 **Table Editor**
2. `analyses` 테이블 선택
3. 분석 후 레코드가 추가되었는지 확인

### 5.2 SQL로 확인
```sql
-- 최근 10개 분석 결과 조회
SELECT id, left(text, 30) AS text_preview, sentiment, confidence, created_at
FROM analyses
ORDER BY created_at DESC
LIMIT 10;

-- 감성별 통계
SELECT sentiment, COUNT(*) AS count, AVG(confidence) AS avg_confidence
FROM analyses
GROUP BY sentiment;
```

---

## 6. 완료 기준 체크리스트

- [ ] Supabase 프로젝트 생성 완료
- [ ] `analyses` 테이블이 SQL Editor에서 오류 없이 생성됨
- [ ] `.env` 파일에 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 저장됨
- [ ] 분석 요청 후 Table Editor에서 새 레코드 확인 가능
- [ ] Supabase 환경 변수 없이 서버 실행 시 경고 로그만 출력되고 앱 중단 없음

---

## 7. 제약 사항

| 항목 | 제약 |
|------|------|
| 무료 플랜 DB 용량 | 500MB (이 프로젝트에서는 충분) |
| 무료 플랜 행 수 | 무제한 |
| 테이블 구조 변경 | `DATABASE.md` 업데이트 후 에이전트에게 승인 받아야 함 |
| 직접 삭제 | 데이터 삭제는 사용자 명시적 요청 시에만 실행 |

---

## 8. 트러블슈팅

| 증상 | 원인 | 해결 방법 |
|------|------|-----------|
| "relation does not exist" 오류 | 테이블 미생성 | SQL Editor에서 CREATE TABLE 재실행 |
| "new row violates row-level security" | RLS 정책 미설정 | 3.3의 CREATE POLICY 실행 |
| "Invalid API key" | 잘못된 키 | .env의 `SUPABASE_ANON_KEY` 재확인 |
| 저장은 되는데 조회가 안 됨 | SELECT 정책 없음 | 현재 설계(v1)에서 의도된 동작 |
