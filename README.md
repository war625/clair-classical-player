# Clair · 클래식 감상실 (Vercel 배포 버전)

**슬립(콜드 스타트) 없이 무료로, PC와 휴대폰 어디서나 즉시 열리는** 클래식 음악 유튜브 플레이어입니다.

- 기존 Java 17 + Spring Boot 버전(`../classical-player`)은 그대로 보존되어 있습니다.
- **프론트엔드**: 정적 HTML/CSS/JS + PWA (`public/`) — 모바일 하단 4탭 내비게이션, 플로팅 미니 플레이어, 홈 화면 추가 지원
- **백엔드**: Vercel Serverless Functions (`api/catalog.js`, `api/tracks.js`) — 외부 패키지 **0개**, Node.js 내장 `fetch` 사용
- **이중 캐싱**:
  - **Vercel Edge CDN**: `Cache-Control: public, s-maxage=604800` (7일 캐시)
  - **브라우저 `localStorage`**: 7일 로컬 캐시 (동일 검색 재조회 시 0ms, API 할당량 **0**)
- **즐겨찾기**: 브라우저 `localStorage`에 영구 저장

## 폴더 구조

```text
classical-player-vercel/
├── api/
│   ├── _catalogData.js   # 작곡가 16 · 독주자 12 · 오케스트라 10 · 지휘자 12 데이터
│   ├── catalog.js        # GET /api/catalog
│   └── tracks.js         # GET /api/tracks (YouTube Data API v3 프록시 + CDN 캐시)
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── manifest.json
│   └── icon.svg
├── package.json
├── vercel.json
└── .env.example
```

## 무료 배포 방법 (GitHub → Vercel, 약 3분)

### 1. GitHub에 `classical-player-vercel`만 새 저장소로 올리기
> ⚠️ `.env` 파일은 절대 GitHub에 올리지 마세요 (`.gitignore`에 이미 포함됨).

```bash
cd classical-player-vercel
git init
git add .
git commit -m "Initial Clair classical player for Vercel"
git branch -M main
git remote add origin https://github.com/<내_아이디>/clair-classical-player.git
git push -u origin main
```

### 2. Vercel에 연결하기
1. [vercel.com](https://vercel.com) 로그인 (GitHub 계정으로 로그인)
2. **Add New… → Project** 클릭 → 방금 만든 `clair-classical-player` 저장소 **Import**
3. **Environment Variables** 펼친 뒤 아래 항목 추가:
   - Key: `YOUTUBE_API_KEY`
   - Value: *(Google Cloud Console에서 발급한 YouTube Data API v3 키)*
4. **Deploy** 클릭!

약 20초 뒤 `https://clair-classical-player.vercel.app` 주소가 생성됩니다.

### 3. 휴대폰에 앱처럼 추가하기 (PWA)
- **iPhone (Safari)**: 배포된 주소 열기 → 공유 버튼(□↑) → **홈 화면에 추가**
- **Android (Chrome)**: 배포된 주소 열기 → 메뉴(⋮) → **홈 화면에 추가 / 앱 설치**

## 보안 체크리스트
- [ ] Google Cloud Console → *API 및 서비스 → 사용자 인증 정보*에서 키의 **API 제한사항**을 `YouTube Data API v3`로 제한
- [ ] 추후 키를 재발급할 때는 Vercel 대시보드 **Settings → Environment Variables**에서 값만 교체 후 **Redeploy**
