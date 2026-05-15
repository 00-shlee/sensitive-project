# DEPLOYMENT.md — 배포 가이드 (Vercel)

> **배포 플랫폼**: Vercel  
> **대상 독자**: 비전공자도 이해할 수 있도록 단계별로 설명합니다.  
> **전제 조건**: GitHub 계정, Vercel 계정, `.env` 파일 준비 완료

---

## 1. Vercel이란?

Vercel은 웹 서비스를 인터넷에 올려놓는(배포하는) 플랫폼입니다.  
코드를 GitHub에 올리면 자동으로 빌드하고 전 세계 사용자가 접근할 수 있는 URL을 만들어 줍니다.

- **무료 플랜**으로 이 프로젝트 운영 가능
- GitHub에 코드를 push하면 자동으로 재배포
- 환경 변수(.env)를 웹 대시보드에서 안전하게 관리

---

## 2. 로컬(내 컴퓨터) 실행 방법

배포 전 로컬에서 먼저 작동을 확인합니다.

### 2.1 사전 준비
- Node.js 18 이상 설치 확인: `node --version`
- npm 설치 확인: `npm --version`

### 2.2 실행 단계

```bash
# 1. 프로젝트 폴더로 이동
cd sentiment-analysis

# 2. 패키지 설치 (처음 한 번만)
npm install

# 3. 환경 변수 파일 생성
cp .env.example .env
# .env 파일을 열어서 실제 값 입력

# 4. 서버 실행
npm start

# 또는 파일 변경 시 자동 재시작 모드 (개발 중 권장)
npm run dev
```

### 2.3 실행 확인
- 터미널에 `✅ 서버 실행 중: http://localhost:3000` 메시지 확인
- 브라우저에서 `http://localhost:3000` 접속
- 텍스트 입력 → 분석 버튼 클릭 → 결과 확인

### 2.4 로컬 실행 체크리스트
- [ ] `npm install` 오류 없이 완료
- [ ] `.env` 파일에 모든 환경 변수 입력 완료
- [ ] `http://localhost:3000` 브라우저에서 접속 가능
- [ ] 분석 기능 정상 동작

---

## 3. GitHub에 코드 올리기

Vercel은 GitHub 저장소와 연결하여 자동 배포합니다.

### 3.1 GitHub 저장소 생성
1. [github.com](https://github.com) 접속 → 로그인
2. 우측 상단 `+` 버튼 → "New repository"
3. Repository name: `sentiment-analysis`
4. Public 또는 Private 선택 → "Create repository"

### 3.2 코드 업로드

```bash
# 프로젝트 폴더에서 실행

# Git 초기화 (처음 한 번만)
git init

# .gitignore 파일 확인 (.env가 포함되어 있는지 반드시 확인)
cat .gitignore

# 파일 추가
git add .

# 커밋
git commit -m "feat: 프로젝트 초기 설정"

# GitHub 저장소 연결 (YOUR_USERNAME을 본인 GitHub 아이디로 변경)
git remote add origin https://github.com/YOUR_USERNAME/sentiment-analysis.git

# 업로드
git push -u origin main
```

> ⚠️ 업로드 전 `.gitignore` 파일에 `.env`가 포함되어 있는지 **반드시** 확인하세요.

### 3.3 `.gitignore` 내용

```gitignore
# 환경 변수 (절대 GitHub에 올리면 안 됨)
.env
.env.local
.env.production

# Node.js 패키지 (용량이 크므로 제외)
node_modules/

# OS 파일
.DS_Store
Thumbs.db

# 에디터 설정
.vscode/
.idea/
```

---

## 4. Vercel에 배포하기

### 4.1 Vercel 계정 생성
1. [vercel.com](https://vercel.com) 접속
2. "Sign Up" → GitHub 계정으로 로그인 (권장)

### 4.2 새 프로젝트 연결
1. Vercel 대시보드 → "Add New..." → "Project"
2. "Import Git Repository" → GitHub 저장소 목록에서 `sentiment-analysis` 선택 → "Import"
3. 설정 화면:
   - **Framework Preset**: `Other` 선택
   - **Root Directory**: `.` (기본값 유지)
   - **Build Command**: 비워두기 (없음)
   - **Output Directory**: `public`
4. "Deploy" 클릭 (첫 배포 약 1~2분 소요)

### 4.3 환경 변수 등록

배포 전 또는 배포 후에 Vercel 대시보드에서 환경 변수를 입력합니다.

1. 프로젝트 페이지 → **Settings** 탭 → **Environment Variables**
2. 아래 변수들을 하나씩 추가:

| Name | Value | Environment |
|------|-------|-------------|
| `OPENAI_API_KEY` | `sk-...` (실제 키) | Production, Preview, Development |
| `SUPABASE_URL` | `https://xxx.supabase.co` | Production, Preview, Development |
| `SUPABASE_ANON_KEY` | `eyJ...` (실제 키) | Production, Preview, Development |

3. 모든 변수 추가 후 → **Deployments** 탭 → 최신 배포 우측 `...` → **Redeploy** 클릭

### 4.4 배포 확인
- Vercel이 제공한 URL (예: `https://sentiment-analysis-xxx.vercel.app`) 접속
- 브라우저에서 전체 기능 동작 확인

---

## 5. `vercel.json` 설정 파일

프로젝트 루트에 `vercel.json` 파일을 생성하여 Vercel이 Node.js 서버를 올바르게 인식하도록 합니다.

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server/index.js",
      "use": "@vercel/node"
    },
    {
      "src": "public/**",
      "use": "@vercel/static"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "server/index.js"
    },
    {
      "src": "/(.*)",
      "dest": "public/$1"
    }
  ]
}
```

> 이 파일은 "API 요청은 Node.js 서버로, 나머지는 정적 파일로 처리" 라는 규칙을 Vercel에 알려줍니다.

---

## 6. 자동 재배포 (GitHub 연동)

Vercel을 GitHub과 연결하면 코드를 push할 때마다 자동으로 재배포됩니다.

```bash
# 코드 수정 후 GitHub에 push하면 Vercel이 자동 배포
git add .
git commit -m "fix: 오류 메시지 텍스트 수정"
git push
```

- **Production 배포**: `main` 브랜치에 push 시 자동 배포
- **Preview 배포**: 다른 브랜치에 push 시 임시 URL로 미리보기 가능

---

## 7. 완료 기준 체크리스트

- [ ] `vercel.json` 파일이 프로젝트 루트에 존재
- [ ] Vercel 대시보드에서 배포 상태가 "Ready" 표시
- [ ] 공개 URL로 접속하여 메인 화면 로드 확인
- [ ] 텍스트 입력 후 분석 버튼 클릭 → 결과 표시 확인
- [ ] Supabase 대시보드에서 배포 환경의 저장 레코드 확인
- [ ] 오류 상황 테스트 (빈 텍스트 제출 → 오류 메시지 표시)

---

## 8. 트러블슈팅

| 증상 | 원인 | 해결 방법 |
|------|------|-----------|
| 배포 후 흰 화면만 표시 | `vercel.json` 경로 오류 | Output Directory 설정 확인 |
| API 호출 시 500 오류 | 환경 변수 미등록 | Vercel Settings → Environment Variables 확인 |
| API 호출 시 CORS 오류 | cors 미들웨어 미적용 | `server/index.js`의 `app.use(cors())` 확인 |
| 배포 후 구버전이 계속 표시 | 브라우저 캐시 | Ctrl+Shift+R (강력 새로고침) |
| `node_modules` 오류 | vercel이 의존성 설치 실패 | `package.json`의 dependencies 확인 |

---

## 9. 배포 URL 관리

| 환경 | URL 형태 | 용도 |
|------|----------|------|
| Production | `https://sentiment-analysis.vercel.app` | 실제 서비스 |
| Preview | `https://sentiment-analysis-git-feature-xxx.vercel.app` | 브랜치 미리보기 |
| Local | `http://localhost:3000` | 개발 테스트 |
