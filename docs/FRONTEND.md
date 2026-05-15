# FRONTEND.md — 프론트엔드 구현 가이드

> **담당 파일**: `public/index.html`, `public/style.css`, `public/app.js`  
> **기술**: HTML5, CSS3, Vanilla JavaScript (프레임워크 없음)  
> **디자인 참고**: Podium 웹사이트 스타일 (에디토리얼, 볼드 타이포, 유기적 형태)

---

## 1. 파일 구조

```
public/
├── index.html      # 단일 HTML 파일 — 모든 UI 마크업
├── style.css       # 전역 스타일, 컴포넌트 스타일, 애니메이션
└── app.js          # 이벤트 핸들러, API 호출, DOM 조작
```

---

## 2. HTML 구조 (`index.html`)

```
<html>
  <head> — 메타태그, Google Fonts 링크, style.css 연결
  <body>
    <div class="bg-texture">   ← 배경 텍스처 레이어
    <main class="card">        ← 메인 흰색 카드 컨테이너
      <header>                 ← 로고 + 네비 영역
      <section class="hero">   ← 블롭 SVG + 슬로건
      <section class="input-section">  ← 텍스트 입력 영역
      <section class="result-section"> ← 결과 표시 영역 (초기 숨김)
      <footer>                 ← 스크롤 힌트 or 저작권
```

---

## 3. 디자인 시스템 (CSS Variables)

`style.css` 최상단에 아래 CSS 변수를 반드시 선언합니다.

```css
:root {
  /* 색상 */
  --color-bg:         #F5F0E8;   /* 따뜻한 크림 배경 */
  --color-card:       #FAFAF7;   /* 카드 흰색 */
  --color-ink:        #0D0D0D;   /* 메인 텍스트 */
  --color-muted:      #888880;   /* 보조 텍스트 */
  --color-border:     #E0DDD5;   /* 구분선 */

  /* 감성별 색상 */
  --color-positive:   #2D7A47;   /* 긍정 — 딥 그린 */
  --color-negative:   #C0392B;   /* 부정 — 딥 레드 */
  --color-neutral:    #555550;   /* 중립 — 차콜 그레이 */

  /* 강조 포인트 */
  --color-accent:     #1A1A1A;   /* 버튼, 볼드 강조 */

  /* 타이포그래피 */
  --font-display:     'Bebas Neue', 'Impact', sans-serif;   /* 헤딩 */
  --font-body:        'DM Sans', 'Helvetica Neue', sans-serif; /* 본문 */

  /* 간격 */
  --space-xs:  0.25rem;
  --space-sm:  0.5rem;
  --space-md:  1rem;
  --space-lg:  2rem;
  --space-xl:  4rem;

  /* 기타 */
  --radius-sm: 4px;
  --radius-md: 12px;
  --radius-blob: 60% 40% 70% 30% / 50% 60% 40% 50%; /* 블롭 border-radius */
  --shadow-card: 0 8px 48px rgba(0,0,0,0.10);
  --transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### Google Fonts 로드
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;700&display=swap" rel="stylesheet">
```

---

## 4. 레이아웃 명세

### 4.1 배경 텍스처
- 전체 뷰포트를 덮는 따뜻한 크림 배경 (`--color-bg`)
- CSS `background-image` 또는 SVG noise filter로 미세한 그레인 텍스처 추가
- 구현: `filter: url(#noise)` 또는 `background-image: url("data:image/svg+xml,...")`

### 4.2 메인 카드
```css
.card {
  background: var(--color-card);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  max-width: 900px;
  margin: 3rem auto;
  padding: var(--space-lg) var(--space-xl);
  position: relative;
  overflow: hidden;
}
```

### 4.3 헤더
- 좌측: 서비스 로고 ("◈ SENTIMENT" 형태, `var(--font-display)`, 24px)
- 우측: 텍스트 네비 링크 ("ANALYZE · ABOUT · CONTACT"), `letter-spacing: 0.15em`, 12px
- `display: flex; justify-content: space-between; align-items: center;`

### 4.4 히어로 섹션
- **좌측 하단**: 볼드 대문자 슬로건 2줄
  ```
  WE ANALYZE THE EMOTION
  BEHIND YOUR WORDS.
  ```
  폰트: `var(--font-display)`, 크기 `clamp(28px, 5vw, 56px)`
- **중앙**: 유기적 블롭 SVG 애니메이션 (아래 5.1 참조)
- **우측 하단**: "SCROLL DOWN" 소문자, `var(--color-muted)`, 11px, `letter-spacing: 0.2em`

### 4.5 입력 섹션
```html
<section class="input-section">
  <label for="text-input" class="input-label">YOUR TEXT</label>
  <div class="textarea-wrapper">
    <textarea id="text-input" maxlength="1000" placeholder="텍스트를 입력하세요..."></textarea>
    <span class="char-count">0 / 1000</span>
  </div>
  <button id="analyze-btn" class="btn-analyze" disabled aria-label="감성 분석 시작">
    ANALYZE
  </button>
</section>
```

**스타일 규칙**:
- textarea: 배경 투명, 테두리 `1px solid var(--color-border)`, 하단 밑줄 강조 스타일
- 버튼 비활성: 배경 `var(--color-border)`, 커서 `not-allowed`
- 버튼 활성: 배경 `var(--color-accent)`, 텍스트 흰색, hover 시 살짝 위로 이동 (`transform: translateY(-2px)`)

### 4.6 결과 섹션
- 초기 상태: `display: none` 또는 `visibility: hidden`
- 결과 수신 후: 페이드인 + 위로 슬라이드 애니메이션

```html
<section class="result-section" id="result-section" aria-live="polite">
  <div class="result-card" id="result-card">
    <div class="result-label">POSITIVE</div>     <!-- 감성 레이블 -->
    <div class="result-confidence">
      <span class="confidence-value">87%</span>
      <div class="confidence-bar">
        <div class="confidence-fill" style="width: 87%"></div>
      </div>
    </div>
    <p class="result-reason">분석 이유 텍스트...</p>
  </div>
</section>
```

---

## 5. 시각 컴포넌트

### 5.1 블롭(Blob) SVG 애니메이션

히어로 영역 중앙에 위치하는 유기적 형태 SVG입니다. 참고 이미지의 검은 유동적 형태를 재현합니다.

```html
<svg class="blob-hero" viewBox="0 0 400 350" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="blobClip">
      <path id="blobPath" d="M200,80 C250,60 310,90 330,150 C350,210 320,270 260,290 C200,310 140,290 110,240 C80,190 90,130 130,100 C150,87 175,95 200,80Z"/>
    </clipPath>
  </defs>
  <!-- 블롭 배경 (단색 또는 클립된 이미지) -->
  <path class="blob-shape" d="M200,80 C250,60 310,90 330,150 ..."/>
  <!-- 작은 위성 블롭들 -->
  <ellipse class="blob-satellite" cx="290" cy="90" rx="28" ry="20"/>
  <ellipse class="blob-satellite" cx="160" cy="60" rx="18" ry="14"/>
</svg>
```

**CSS 애니메이션**:
```css
.blob-shape {
  fill: var(--color-ink);
  animation: blobMorph 8s ease-in-out infinite;
}
@keyframes blobMorph {
  0%, 100% { d: path("M200,80 C250,60 310,90 330,150 ..."); }
  50%       { d: path("M200,70 C260,55 320,100 335,160 ..."); }
}
.blob-satellite {
  fill: var(--color-ink);
  animation: floatSatellite 5s ease-in-out infinite alternate;
}
@keyframes floatSatellite {
  from { transform: translateY(0); }
  to   { transform: translateY(-8px); }
}
```

> ⚠️ `d` 속성 애니메이션은 Chrome/Firefox에서 동작하지만 Safari 구버전에서 미지원입니다. 폴백으로 `opacity` 또는 `transform` 애니메이션을 추가합니다.

### 5.2 결과 블롭 (감성 색상 변경)

분석 완료 시 히어로 블롭의 색상이 감성에 따라 변경됩니다:
```javascript
// app.js
function updateBlobColor(sentiment) {
  const blob = document.querySelector('.blob-shape');
  const colorMap = {
    positive: 'var(--color-positive)',
    negative: 'var(--color-negative)',
    neutral:  'var(--color-neutral)',
  };
  blob.style.fill = colorMap[sentiment] ?? 'var(--color-ink)';
  blob.style.transition = 'fill 0.8s ease';
}
```

### 5.3 신뢰도 바
```css
.confidence-bar {
  height: 4px;
  background: var(--color-border);
  border-radius: 2px;
  overflow: hidden;
  margin-top: var(--space-sm);
}
.confidence-fill {
  height: 100%;
  background: currentColor;  /* 부모의 color 상속 */
  border-radius: 2px;
  transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
  width: 0;  /* 초기값 0, JS로 변경 */
}
```

### 5.4 로딩 인디케이터
버튼 텍스트를 "ANALYZING..." 으로 변경 + 3개의 점이 순차적으로 깜빡이는 CSS 애니메이션:
```css
@keyframes ellipsis {
  0%   { content: '.'; }
  33%  { content: '..'; }
  66%  { content: '...'; }
  100% { content: '.'; }
}
```

---

## 6. JavaScript 로직 (`app.js`)

### 6.1 상수 정의
```javascript
// 반드시 파일 상단에 위치
const API_ENDPOINT = '/api/analyze';
const MAX_CHARS = 1000;
const MIN_CHARS = 1;
```

### 6.2 이벤트 등록 순서
```javascript
document.addEventListener('DOMContentLoaded', () => {
  const textInput = document.getElementById('text-input');
  const analyzeBtn = document.getElementById('analyze-btn');
  const charCount = document.querySelector('.char-count');

  // 1. 글자 수 카운터 업데이트
  textInput.addEventListener('input', handleInput);

  // 2. 분석 버튼 클릭
  analyzeBtn.addEventListener('click', handleAnalyze);
});
```

### 6.3 `handleInput` 함수
```javascript
function handleInput(e) {
  const text = e.target.value;
  const trimmed = text.trim();
  charCount.textContent = `${text.length} / ${MAX_CHARS}`;
  analyzeBtn.disabled = trimmed.length < MIN_CHARS;
}
```

### 6.4 `handleAnalyze` 함수 (핵심)
```javascript
async function handleAnalyze() {
  const text = document.getElementById('text-input').value.trim();
  if (!text) return;

  setLoadingState(true);
  hideResult();

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(response.status, errorData.message);
    }

    const data = await response.json();
    displayResult(data);
  } catch (error) {
    displayError(error);
  } finally {
    setLoadingState(false);
  }
}
```

### 6.5 `displayResult` 함수
```javascript
function displayResult({ sentiment, confidence, reason }) {
  const section = document.getElementById('result-section');
  const labelEl = document.querySelector('.result-label');
  const confValueEl = document.querySelector('.confidence-value');
  const confFillEl = document.querySelector('.confidence-fill');
  const reasonEl = document.querySelector('.result-reason');

  const labelMap = { positive: '긍정 POSITIVE', negative: '부정 NEGATIVE', neutral: '중립 NEUTRAL' };

  labelEl.textContent = labelMap[sentiment] ?? sentiment;
  labelEl.className = `result-label sentiment-${sentiment}`;

  confValueEl.textContent = confidence != null ? `${confidence}%` : '—';
  // 애니메이션을 위해 다음 프레임에 width 적용
  requestAnimationFrame(() => {
    confFillEl.style.width = confidence != null ? `${confidence}%` : '0%';
  });

  reasonEl.textContent = reason ?? '';
  reasonEl.style.display = reason ? 'block' : 'none';

  updateBlobColor(sentiment);
  showResult();
}
```

### 6.6 오류 표시 함수
```javascript
const ERROR_MESSAGES = {
  400: '분석할 텍스트를 입력해 주세요.',
  422: '입력 내용을 확인해 주세요.',
  429: '잠시 후 다시 시도해 주세요.',
  500: '서버 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  0:   '서버에 연결할 수 없습니다. 인터넷 연결을 확인해 주세요.',
};

function displayError(error) {
  const message = ERROR_MESSAGES[error.status] ?? '알 수 없는 오류가 발생했습니다.';
  // 결과 섹션에 오류 카드 표시
  const section = document.getElementById('result-section');
  section.innerHTML = `
    <div class="error-card">
      <span class="error-icon">!</span>
      <p class="error-message">${message}</p>
    </div>
  `;
  showResult();
}
```

---

## 7. 반응형 브레이크포인트

```css
/* 모바일 우선 */
.card { padding: var(--space-md); margin: 1rem; }
.blob-hero { width: 200px; height: 180px; }

/* 태블릿 이상 */
@media (min-width: 768px) {
  .card { padding: var(--space-lg) var(--space-xl); margin: 2rem auto; }
  .blob-hero { width: 320px; height: 280px; }
}

/* 데스크탑 */
@media (min-width: 1024px) {
  .card { max-width: 900px; }
  .blob-hero { width: 400px; height: 350px; }
}
```

---

## 8. 완료 기준 체크리스트

- [ ] 빈 텍스트 입력 시 분석 버튼이 비활성화 상태
- [ ] 글자 수 카운터가 실시간으로 업데이트됨
- [ ] 로딩 중 버튼 텍스트가 "ANALYZING..."으로 변경되고 클릭 불가
- [ ] 결과 수신 후 페이드인 애니메이션으로 결과 카드 표시
- [ ] 감성 레이블(긍정/부정/중립)이 올바른 색상으로 표시
- [ ] 신뢰도 바가 애니메이션으로 채워짐
- [ ] 이유 텍스트가 없으면 해당 영역이 숨겨짐
- [ ] 오류 발생 시 오류 카드 표시, 앱 중단 없음
- [ ] 블롭 색상이 감성에 따라 변경됨
- [ ] 모바일(360px) 화면에서 레이아웃 깨지지 않음

---

## 9. 검증 방법

1. **Chrome DevTools** → Device Toolbar → iPhone SE(375px)에서 레이아웃 확인
2. **Network 탭** → Offline 설정 후 분석 시도 → 네트워크 오류 메시지 확인
3. **Throttle** → Slow 3G 설정 후 로딩 인디케이터 동작 확인
4. **Accessibility** → Lighthouse → Accessibility 점수 80점 이상 확인
