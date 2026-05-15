# UI-DESIGN.md — UI 디자인 시스템 및 시각 명세

> **참고 레퍼런스**: Podium 웹사이트 (에디토리얼 스타일, 유기적 형태, 볼드 타이포그래피)  
> **담당 파일**: `public/style.css`, `public/index.html` (SVG 컴포넌트)  
> **설계 원칙**: 단순함 · 대담함 · 에디토리얼

---

## 1. 디자인 컨셉

레퍼런스 이미지에서 추출한 핵심 요소:

| 요소 | 레퍼런스 특징 | 이 프로젝트에서의 적용 |
|------|--------------|----------------------|
| 배경 | 따뜻한 오렌지/베이지 텍스처 | 크림 배경 + CSS grain 필터 |
| 카드 | 흰색 둥근 카드가 배경 위에 부유 | 메인 컨테이너를 카드로 처리 |
| 타이포 | Bebas Neue 스타일 대문자 볼드 | 헤딩·슬로건·버튼에 적용 |
| 형태 | 검은 유동적 블롭 (여러 크기) | 감성 분석 결과 시각화 요소 |
| 네비 | 대문자 얇은 레터스페이싱 | 상단 헤더 링크 |
| 슬로건 | 좌하단 대문자 2줄 | 서비스 소개 문구 |
| 힌트 | 우하단 "SCROLL DOWN" | "분석 시작" 또는 저작권 |

---

## 2. 컬러 시스템

### 2.1 기본 팔레트

```css
/* 기본 색상 */
--color-bg:       #F5F0E8;   /* 따뜻한 크림 — 전체 배경 */
--color-card:     #FAFAF7;   /* 오프화이트 — 메인 카드 */
--color-ink:      #0D0D0D;   /* 거의 검정 — 기본 텍스트 */
--color-muted:    #888880;   /* 회색 — 보조 텍스트, 힌트 */
--color-border:   #E0DDD5;   /* 베이지 — 구분선, 비활성 */
--color-surface:  #F0EDE5;   /* 연한 크림 — 입력창 배경 */
```

### 2.2 감성별 포인트 컬러

```css
/* 긍정 (Positive) */
--color-positive:         #2D7A47;   /* 딥 그린 — 메인 */
--color-positive-light:   #E8F5EE;   /* 연한 그린 — 배경 틴트 */
--color-positive-blob:    #3A9B5C;   /* 블롭 채색용 */

/* 부정 (Negative) */
--color-negative:         #C0392B;   /* 딥 레드 — 메인 */
--color-negative-light:   #FDECEB;   /* 연한 레드 — 배경 틴트 */
--color-negative-blob:    #E74C3C;   /* 블롭 채색용 */

/* 중립 (Neutral) */
--color-neutral:          #555550;   /* 차콜 — 메인 */
--color-neutral-light:    #F0EFED;   /* 연한 회색 — 배경 틴트 */
--color-neutral-blob:     #0D0D0D;   /* 블롭 채색용 (기본 검정) */
```

### 2.3 색상 사용 규칙

- 결과 레이블 텍스트: 해당 감성의 메인 컬러
- 결과 카드 배경: 해당 감성의 라이트 컬러
- 신뢰도 바 채움: 해당 감성의 메인 컬러
- 블롭 SVG: 해당 감성의 블롭 컬러

---

## 3. 타이포그래피

### 3.1 폰트 스택

```css
--font-display: 'Bebas Neue', 'Impact', 'Arial Black', sans-serif;
--font-body:    'DM Sans', 'Helvetica Neue', 'Arial', sans-serif;
```

**Google Fonts 로드** (HTML `<head>`에 추가):
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,700&display=swap" rel="stylesheet">
```

### 3.2 타이포그래피 스케일

| 역할 | 폰트 | 크기 | 굵기 | 변환 | Letter Spacing |
|------|------|------|------|------|----------------|
| 로고 | Display | 22px | — | uppercase | 0.05em |
| 히어로 슬로건 | Display | clamp(28px, 5vw, 52px) | — | uppercase | 0 |
| 결과 레이블 | Display | clamp(36px, 7vw, 72px) | — | uppercase | 0.02em |
| 네비 링크 | Body | 11px | 500 | uppercase | 0.18em |
| 입력 레이블 | Body | 11px | 700 | uppercase | 0.15em |
| 본문·이유 텍스트 | Body | 15px | 300 | none | 0 |
| 신뢰도 수치 | Display | clamp(24px, 4vw, 42px) | — | none | 0 |
| 보조 텍스트 | Body | 12px | 400 | none | 0 |

---

## 4. 간격 및 레이아웃

### 4.1 간격 토큰

```css
--space-2:   2px;
--space-4:   4px;
--space-8:   8px;
--space-12:  12px;
--space-16:  16px;
--space-24:  24px;
--space-32:  32px;
--space-48:  48px;
--space-64:  64px;
--space-96:  96px;
```

### 4.2 카드 레이아웃

```
[outer: bg-texture fullscreen]
  [.card 최대 900px, 여백 3rem auto]
    [header: 헤더 영역 48px 높이]
    ─────────────────────────────
    [.hero: 히어로 섹션 280px 높이]
      [.hero-slogan: 좌하단 절대 위치]
      [.blob-container: 중앙]
      [.scroll-hint: 우하단 절대 위치]
    ─────────────────────────────
    [.input-section: 패딩 48px 상하]
      [label → textarea → char-count → button]
    ─────────────────────────────
    [.result-section: 초기 숨김]
      [.result-card: 패딩 32px, 배경 틴트]
```

### 4.3 그리드 브레이크포인트

```css
/* 모바일 (360px ~ 767px) */
/* 단일 컬럼, 카드 margin 16px */

/* 태블릿 (768px ~ 1023px) */
/* 카드 margin 2rem auto */

/* 데스크탑 (1024px+) */
/* 카드 max-width 900px, 히어로 섹션 가로 분할 가능 */
```

---

## 5. 블롭(Blob) SVG 디자인 명세

### 5.1 히어로 블롭 구성
레퍼런스 이미지의 블롭은 크게 3개로 구성됩니다:
- **메인 블롭**: 중앙 대형 유기적 형태
- **위성 블롭 1**: 우상단 소형 타원
- **위성 블롭 2**: 좌측 소형 타원

### 5.2 SVG 경로 설계 원칙

```
- Bezier 곡선으로 자연스러운 유기적 형태 구현
- 완전히 닫힌 경로 (Z 명령어로 종료)
- 초기 색상: --color-ink (#0D0D0D)
- 분석 후 감성에 따라 색상 전환 (JS로 제어)
```

### 5.3 블롭 크기 가이드

| 디바이스 | 메인 블롭 | SVG viewBox |
|----------|-----------|-------------|
| 모바일 | 160×140px | 0 0 280 240 |
| 태블릿 | 280×240px | 0 0 400 340 |
| 데스크탑 | 380×320px | 0 0 500 420 |

### 5.4 애니메이션 타이밍

```css
/* 블롭 형태 변형 */
.blob-shape {
  animation: blobMorph 9s ease-in-out infinite;
}

/* 위성 블롭 부유 */
.blob-satellite-1 {
  animation: floatUp 6s ease-in-out infinite alternate;
}
.blob-satellite-2 {
  animation: floatUp 4.5s ease-in-out infinite alternate-reverse;
}

/* 색상 전환 (감성 결과 후) */
.blob-shape {
  transition: fill 0.9s cubic-bezier(0.4, 0, 0.2, 1);
}

/* 타이밍 함수 */
@keyframes floatUp {
  from { transform: translateY(0px); }
  to   { transform: translateY(-10px); }
}
```

---

## 6. UI 컴포넌트 상세

### 6.1 텍스트 입력 영역

```
┌────────────────────────────────────────┐
│ YOUR TEXT                              │ ← 레이블 (11px, uppercase, bold)
│                                        │
│  텍스트를 입력하세요...                 │ ← textarea (150px 높이)
│                                        │
│                              0 / 1000  │ ← 글자 수 카운터 (우하단)
└────────────────────────────────────────┘
                    [  ANALYZE  ]          ← 버튼 (전체 너비)
```

**버튼 상태**:
- 비활성: 배경 `#E0DDD5`, 텍스트 `#888880`, 커서 `not-allowed`
- 활성 (hover 전): 배경 `#0D0D0D`, 텍스트 `#FAFAF7`
- 활성 (hover): `transform: translateY(-2px)`, `box-shadow: 0 4px 20px rgba(0,0,0,0.15)`
- 로딩 중: 배경 `#555550`, 텍스트 "ANALYZING...", 클릭 불가

### 6.2 결과 카드

```
┌─────────────────────────────────────────┐
│                                         │  ← 감성별 배경 틴트 컬러
│  POSITIVE                               │  ← 레이블 (대형 Display 폰트)
│                                         │
│  87%    ████████████████░░░░            │  ← 신뢰도 + 진행 바
│                                         │
│  "텍스트에서 기쁨과 만족감을 표현하는  │  ← 분석 이유 (Body 폰트, 300)
│   어휘가 다수 발견되었습니다..."        │
│                                         │
└─────────────────────────────────────────┘
```

**결과 카드 진입 애니메이션**:
```css
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
.result-section.visible {
  animation: slideUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}
```

### 6.3 오류 카드

```
┌─────────────────────────────────────────┐
│                                         │
│   !   서버에 연결할 수 없습니다.        │
│       인터넷 연결을 확인해 주세요.     │
│                                         │
└─────────────────────────────────────────┘
```
- 배경: `#FFF5F5` (연한 레드 틴트)
- 테두리: `1px solid #FDECEB`
- 아이콘(!): `var(--color-negative)`, 원형 배지

---

## 7. 마이크로 인터랙션

| 인터랙션 | 트리거 | 애니메이션 |
|---------|--------|-----------|
| 버튼 활성화 | 텍스트 입력 | 배경색 전환 0.2s |
| 버튼 hover | 마우스 오버 | translateY(-2px) 0.15s |
| 분석 시작 | 버튼 클릭 | 블롭 pulse (scale 1→1.05→1) |
| 결과 표시 | API 응답 | slideUp 0.5s |
| 신뢰도 바 | 결과 수신 | width 0→N% 1s cubic-bezier |
| 블롭 색상 | 결과 수신 | fill 전환 0.9s |
| 오류 표시 | API 실패 | shake 0.4s (좌우 흔들림) |

```css
/* 오류 시 흔들림 효과 */
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%      { transform: translateX(-8px); }
  40%      { transform: translateX(8px); }
  60%      { transform: translateX(-5px); }
  80%      { transform: translateX(5px); }
}
.error-card {
  animation: shake 0.4s ease;
}
```

---

## 8. 배경 텍스처 구현

레퍼런스의 따뜻한 그레인 텍스처는 SVG 필터로 구현합니다:

```html
<!-- index.html body 직후 추가 -->
<svg style="display:none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="grain">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.65"
        numOctaves="3"
        stitchTiles="stitch"
        result="noise"/>
      <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise"/>
      <feBlend in="SourceGraphic" in2="grayNoise" mode="overlay" result="blend"/>
      <feComposite in="blend" in2="SourceGraphic" operator="in"/>
    </filter>
  </defs>
</svg>
```

```css
/* 텍스처 배경 레이어 */
.bg-texture {
  position: fixed;
  inset: 0;
  background-color: var(--color-bg);
  filter: url(#grain);
  z-index: -1;
}
```

---

## 9. 완료 기준 체크리스트

- [ ] Google Fonts (Bebas Neue + DM Sans)가 정상 로드됨
- [ ] 배경에 따뜻한 크림 + 그레인 텍스처가 적용됨
- [ ] 메인 카드가 배경 위에 그림자와 함께 부유한 느낌
- [ ] 히어로 블롭 SVG가 부드럽게 형태 변형 애니메이션
- [ ] 감성 결과 수신 시 블롭 색상이 자연스럽게 전환
- [ ] 신뢰도 바가 애니메이션으로 채워짐
- [ ] 결과 카드가 슬라이드업 애니메이션으로 등장
- [ ] 오류 카드가 흔들림 애니메이션으로 등장
- [ ] 모든 버튼 상태가 시각적으로 구분됨
- [ ] 모바일에서 레이아웃 깨지지 않음
