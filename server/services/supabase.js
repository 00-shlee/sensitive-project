/**
 * server/services/supabase.js — Supabase 클라이언트 초기화 및 데이터 저장 함수
 */

import { createClient } from '@supabase/supabase-js';

// 환경 변수 검증
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

let supabase = null;

const isPlaceholder = (val) => !val || val.includes('your_');

if (!isPlaceholder(supabaseUrl) && !isPlaceholder(supabaseKey)) {
  supabase = createClient(supabaseUrl, supabaseKey);
} else {
  console.warn('[supabase] 환경 변수가 설정되지 않았거나 플레이스홀더입니다. 저장 기능이 비활성화됩니다.');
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
    console.warn('[supabase] 클라이언트가 초기화되지 않아 저장을 건너뜜');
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
