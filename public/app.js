/**
 * public/app.js — 이벤트 핸들러, API 호출, DOM 조작
 */

document.addEventListener('DOMContentLoaded', () => {
    // Constants
    const API_ENDPOINT = '/api/analyze';
    const MAX_CHARS = 1000;
    const MIN_CHARS = 1;

    // DOM Elements
    const textInput = document.getElementById('text-input');
    const analyzeBtn = document.getElementById('analyze-btn');
    const charCount = document.querySelector('.char-count');
    const resultSection = document.getElementById('result-section');
    const blobShape = document.querySelector('.blob-shape');
    const blobSatellites = document.querySelectorAll('.blob-satellite');

    /**
     * 입력 핸들러: 글자 수 업데이트 및 버튼 활성화 제어
     */
    function handleInput(e) {
        const text = e.target.value;
        const trimmed = text.trim();
        
        charCount.textContent = `${text.length} / ${MAX_CHARS}`;
        analyzeBtn.disabled = trimmed.length < MIN_CHARS;

        // 글자 수 초과 시 시각적 피드백 (textarea maxlength가 1000이라 브라우저에서 막히지만 안전 장치)
        if (text.length >= MAX_CHARS) {
            charCount.style.color = 'var(--color-negative)';
        } else {
            charCount.style.color = 'var(--color-muted)';
        }
    }

    /**
     * 로딩 상태 설정
     */
    function setLoading(isLoading) {
        if (isLoading) {
            analyzeBtn.disabled = true;
            analyzeBtn.innerHTML = 'ANALYZING<span class="loading-dots"></span>';
            textInput.disabled = true;
        } else {
            analyzeBtn.disabled = false;
            analyzeBtn.textContent = 'ANALYZE';
            textInput.disabled = false;
        }
    }

    /**
     * 결과 섹션 숨기기
     */
    function hideResult() {
        resultSection.classList.remove('visible');
    }

    /**
     * 블롭 색상 및 상태 업데이트
     */
    function updateBlob(sentiment = 'default') {
        const colorMap = {
            positive: 'var(--color-positive)',
            negative: 'var(--color-negative)',
            neutral:  'var(--color-neutral)',
            default:  'var(--color-ink)'
        };

        const targetColor = colorMap[sentiment] || colorMap.default;
        
        blobShape.style.fill = targetColor;
        blobSatellites.forEach(sat => {
            sat.style.fill = targetColor;
            sat.style.transition = 'fill 0.9s ease';
        });

        // 결과 수신 시 블롭에 맥동 효과 추가
        if (sentiment !== 'default') {
            blobShape.style.transformOrigin = 'center';
            blobShape.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(1.05)' },
                { transform: 'scale(1)' }
            ], {
                duration: 600,
                easing: 'ease-in-out'
            });
        }
    }

    /**
     * 결과 표시
     */
    function displayResult({ sentiment, confidence, reason }) {
        const labelMap = { 
            positive: '긍정 POSITIVE', 
            negative: '부정 NEGATIVE', 
            neutral: '중립 NEUTRAL' 
        };

        resultSection.innerHTML = `
            <div class="result-card bg-${sentiment}">
                <div class="result-label sentiment-${sentiment}">${labelMap[sentiment] || sentiment}</div>
                <div class="confidence-container sentiment-${sentiment}">
                    <div class="confidence-header">
                        <span class="confidence-value">${confidence != null ? confidence + '%' : '—'}</span>
                        <span style="font-size: 11px; font-weight: 700; letter-spacing: 0.1em;">CONFIDENCE</span>
                    </div>
                    <div class="confidence-bar">
                        <div class="confidence-fill" style="width: 0%"></div>
                    </div>
                </div>
                ${reason ? `<p class="result-reason">${reason}</p>` : ''}
            </div>
        `;

        // 애니메이션 효과를 위해 지연 실행
        setTimeout(() => {
            resultSection.classList.add('visible');
            const fill = resultSection.querySelector('.confidence-fill');
            if (fill && confidence != null) {
                fill.style.width = `${confidence}%`;
            }
        }, 100);

        updateBlob(sentiment);
    }

    /**
     * 오류 표시
     */
    function displayError(error) {
        const errorMessages = {
            400: '분석할 텍스트를 입력해 주세요.',
            422: '입력 내용이 너무 깁니다. (최대 1000자)',
            429: '요청 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.',
            500: '서버 내부 오류가 발생했습니다.',
            0:   '서버에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.'
        };

        const message = errorMessages[error.status] || error.message || '알 수 없는 오류가 발생했습니다.';

        resultSection.innerHTML = `
            <div class="error-card">
                <div class="error-icon">!</div>
                <div class="error-content">
                    <p style="font-weight: 700; font-size: 14px;">ANALYSIS FAILED</p>
                    <p class="error-message" style="font-size: 13px; opacity: 0.8;">${message}</p>
                </div>
            </div>
        `;

        setTimeout(() => {
            resultSection.classList.add('visible');
        }, 100);

        updateBlob('default');
    }

    /**
     * 분석 실행
     */
    async function handleAnalyze() {
        const text = textInput.value.trim();
        if (!text) return;

        setLoading(true);
        hideResult();

        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            const data = await response.json();

            if (!response.ok) {
                const error = new Error(data.message || 'API 오류');
                error.status = response.status;
                throw error;
            }

            displayResult(data);
        } catch (error) {
            console.error('[App] Error:', error);
            displayError(error);
        } finally {
            setLoading(false);
        }
    }

    // Event Listeners
    textInput.addEventListener('input', handleInput);
    analyzeBtn.addEventListener('click', handleAnalyze);

    // Initial State
    updateBlob('default');
});
