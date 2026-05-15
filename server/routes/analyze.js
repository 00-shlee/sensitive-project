/**
 * server/routes/analyze.js — /api/analyze 엔드포인트 처리
 */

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
      message: error.message || '분석 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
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
