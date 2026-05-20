# Todo Pulse Board

> 🚀 **[Live Demo](https://jijii779.github.io/todo/)** - GitHub Pages에서 바로 체험해보세요!

Supabase 기반 칸반 보드 스타일 Todo 관리 앱입니다. 사용자 인증, 목적별 분류, 우선순위 관리, 365일 완료 히트맵 등의 기능을 제공합니다.

## ✨ 주요 기능

- 🔐 **사용자 인증**: 이메일/비밀번호, Google, GitHub 소셜 로그인
- 📊 **목적별 칸반 보드**: 목적(Purpose)별로 할일을 시각화
- 🎯 **3단계 우선순위**: 높음(빨강)/보통(노랑)/낮음(초록) 색상 구분
- 🖱️ **드래그 앤 드롭**: 직관적인 카드 이동 및 우선순위 변경
- 📈 **365일 히트맵**: GitHub 스타일 완료율 시각화
- 📋 **정렬 기능**: 목적별/우선순위별/생성일순 정렬
- 🎨 **다크 테마**: 눈이 편한 고급스러운 UI
- 📱 **반응형 디자인**: 모바일/태블릿/데스크톱 지원

## 🛠️ 기술 스택

- **Frontend**: 순수 HTML/CSS/JavaScript (ES6+ Modules, No Framework)
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Hosting**: GitHub Pages (정적 호스팅)
- **Fonts**: Pretendard (Google Fonts)

## 📦 사전 요구사항

### 로컬 개발
- Python 3.x (로컬 서버 구동용)
- Supabase 계정 및 프로젝트
- 모던 웹 브라우저 (Chrome, Firefox, Edge 등)

### GitHub Pages 배포
- GitHub 계정
- Git 설치
- Supabase 프로젝트 (기존 것 사용 가능)

## Supabase 설정 가이드

### 1단계: Supabase 프로젝트 생성

1. [Supabase 대시보드](https://app.supabase.com)에 로그인
2. "New Project" 버튼 클릭
3. 프로젝트 정보 입력:
   - **Project Name**: 원하는 이름 (예: `todo-pulse`)
   - **Database Password**: 안전한 비밀번호 생성 (반드시 저장!)
   - **Region**: 가까운 지역 선택 (예: `Northeast Asia (Seoul)`)
4. "Create new project" 클릭 (프로젝트 생성에 약 2분 소요)

### 2단계: 데이터베이스 테이블 생성

프로젝트가 생성되면 테이블과 RLS 정책을 설정해야 합니다.

1. 왼쪽 메뉴에서 **SQL Editor** 클릭
2. "New query" 버튼 클릭
3. `supabase.sql` 파일의 전체 내용을 복사하여 붙여넣기
4. 우측 하단의 **Run** 버튼 클릭 (또는 Ctrl+Enter)
5. 성공 메시지 확인

#### 생성되는 테이블

- **profiles**: 사용자 프로필 정보
- **purposes**: 목적(칸반 컬럼) 정보
- **tasks**: 할일 카드 정보

### 3단계: 인증(Auth) 설정

이메일/비밀번호 로그인을 활성화해야 합니다.

1. 왼쪽 메뉴에서 **Authentication** 클릭
2. **Providers** 탭 선택
3. **Email** provider 찾기
4. 다음 설정 확인:
   - **Enable Email provider**: ON (체크됨)
   - **Confirm email**: 개발 중에는 OFF 권장 (테스트 용이)
   - **Secure email change**: OFF (선택 사항)
5. 변경 사항이 있으면 **Save** 클릭

### 4단계: API 키 확인

앱과 Supabase를 연결하기 위한 키를 확인합니다.

1. 왼쪽 메뉴에서 **Settings** 클릭
2. **API** 메뉴 선택
3. 다음 정보 확인:
   - **Project URL**: `https://xxx.supabase.co` 형식
   - **anon public** key: `eyJ...` 로 시작하는 긴 JWT 토큰

#### 주의사항

- **anon public** key만 프론트엔드에 사용
- **service_role** key는 절대 브라우저에 노출하지 말 것
- 키가 유출되면 Supabase 대시보드에서 재발급 가능

### 5단계: 앱 설정 파일 업데이트

`app.js` 파일의 상단 부분을 자신의 Supabase 정보로 수정합니다.

```javascript
// app.js 파일의 3-5번 줄
const SUPABASE_URL = "https://YOUR_PROJECT_ID.supabase.co";
const SUPABASE_ANON_KEY = "YOUR_ANON_PUBLIC_KEY";
```

**현재 설정된 값**:
- URL: `https://fhqpwznhogbevlvmezhr.supabase.co`
- Key: 이미 설정되어 있음

만약 새 프로젝트를 만들었다면, 위 값들을 자신의 프로젝트 정보로 교체하세요.

## 🚀 빠른 시작

### GitHub Pages에서 바로 사용하기 (추천)

**배포된 라이브 버전**: [https://jijii779.github.io/todo/](https://jijii779.github.io/todo/)

1. 위 링크 접속
2. 회원가입 (이메일/비밀번호 입력)
3. 바로 사용 시작!

---

## 💻 로컬 개발 환경 구축

### WSL/Linux/Mac 환경

1. 터미널에서 프로젝트 폴더로 이동:
```bash
cd /home/xpert/work/kosa-vibecoding-2026-2nd/src/exercise/jihye/day03/todo
```

2. Python HTTP 서버 실행:
```bash
python3 -m http.server 8765
```

3. 브라우저에서 다음 주소로 접속:
```
http://localhost:8765/index.html
```

### Windows 환경

1. 명령 프롬프트(CMD) 또는 PowerShell에서 프로젝트 폴더로 이동
2. Python HTTP 서버 실행:
```cmd
python -m http.server 8765
```

3. 브라우저에서 접속:
```
http://localhost:8765/index.html
```

### 중요: 파일 직접 열기는 지원하지 않음

이 앱은 ES6 모듈을 사용하므로 `index.html`을 더블클릭하여 `file://` 프로토콜로 열면 **CORS 에러**가 발생합니다. 반드시 HTTP 서버를 통해 실행하세요.

## 첫 실행 및 테스트

### 1. 회원가입

1. 앱이 로드되면 상단에 로그인 폼이 표시됩니다
2. 이메일과 비밀번호를 입력합니다
3. **Sign Up** 버튼을 클릭합니다
4. 성공 메시지가 표시되면 같은 정보로 **Sign In**을 클릭합니다

### 2. 로그인

- 이미 가입한 경우 이메일/비밀번호 입력 후 **Sign In** 클릭
- 로그인에 성공하면 자동으로 기본 목적(Work, Study, Personal)이 생성됩니다

### 3. 연결 확인

로그인 후 화면 우측 상단의 **Connection** 패널을 확인하세요:

- **Supabase URL**: 연결된 프로젝트 URL
- **Session**: "인증됨" 표시
- **Data**: `3 목적 / 0 할일` (초기 상태)
- **Error**: "없음"

만약 에러가 표시되면 아래 트러블슈팅을 참고하세요.

## 트러블슈팅

### 문제: "relation does not exist" 에러

**원인**: 테이블이 생성되지 않음

**해결**:
1. Supabase 대시보드의 SQL Editor를 엽니다
2. `supabase.sql` 파일 내용을 다시 실행합니다
3. Table Editor에서 `purposes`, `tasks`, `profiles` 테이블이 있는지 확인합니다

### 문제: "Invalid API key" 또는 인증 실패

**원인**: API 키가 잘못되었거나 만료됨

**해결**:
1. Supabase 대시보드 > Settings > API로 이동
2. Project URL과 anon key가 `app.js`의 값과 일치하는지 확인
3. 불일치 시 `app.js` 파일을 수정하고 브라우저를 새로고침

### 문제: "Email not confirmed" 메시지 표시

**원인**: 이메일 확인이 활성화되어 있음

**해결 방법 1** (권장 - 개발 중):
1. Supabase 대시보드 > Authentication > Providers
2. Email provider의 "Confirm email" 설정을 OFF로 변경
3. 기존 사용자를 삭제하고 다시 가입

**해결 방법 2**:
1. 가입 시 입력한 이메일의 수신함을 확인
2. Supabase에서 보낸 확인 메일의 링크를 클릭

### 문제: "User already registered" 에러

**원인**: 이미 가입된 이메일

**해결**:
- Sign Up 대신 **Sign In** 버튼을 사용하세요
- 비밀번호를 잊은 경우 Supabase 대시보드에서 사용자를 삭제하고 재가입

### 문제: 로그인은 되지만 데이터가 보이지 않음

**원인**: RLS(Row Level Security) 정책 문제

**확인 사항**:
1. 브라우저 개발자 도구(F12) > Console 탭에서 에러 확인
2. "permission denied" 또는 "new row violates row-level security policy" 에러가 있는지 확인

**해결**:
1. Supabase 대시보드 > Database > Tables
2. `purposes` 및 `tasks` 테이블 선택
3. "RLS enabled" 체크박스가 켜져 있는지 확인
4. Policies 탭에서 정책이 올바르게 생성되어 있는지 확인
5. 문제가 계속되면 `supabase.sql`을 다시 실행

### 문제: CORS 에러 발생

**원인**: 파일을 직접 열었거나 잘못된 방식으로 실행

**해결**:
- `file://` 프로토콜이 아닌 HTTP 서버를 통해 실행
- `python3 -m http.server 8765` 명령으로 서버 시작
- `http://localhost:8765/index.html`로 접속

## 주요 기능 사용법

### 할일 추가
1. 상단 "Add New Task" 폼에서:
   - 제목 입력
   - 목적 선택
   - 우선순위 선택
2. "Add" 버튼 클릭

### 할일 완료 처리
- 카드의 체크박스 클릭
- 또는 카드 본문 영역 클릭

### 카드 이동
- 카드를 드래그하여 다른 목적/우선순위 칸으로 이동
- 같은 칸 내에서 순서 변경 가능

### 목적 추가
1. "Add New Purpose" 폼에 이름 입력
2. "Add" 버튼 클릭

### 목적 이름 변경
- 칸반 보드에서 목적 이름을 직접 클릭하여 수정

## 파일 구조

```
todo/
├── index.html          # 메인 HTML 파일
├── styles.css          # 전체 스타일시트
├── app.js              # 메인 애플리케이션 로직 및 Supabase 연동
├── supabase.sql        # 데이터베이스 스키마 및 RLS 정책
├── supabase.md         # Supabase 연동 설계 문서
└── README.md           # 이 파일
```

## 데이터베이스 스키마

### profiles 테이블
- `id`: 사용자 ID (auth.users 참조)
- `display_name`: 표시 이름
- `avatar_url`: 프로필 이미지 URL

### purposes 테이블
- `id`: 목적 ID
- `user_id`: 소유자 ID
- `name`: 목적 이름
- `sort_order`: 정렬 순서
- `color`: 색상 (선택 사항)
- `is_archived`: 보관 여부

### tasks 테이블
- `id`: 할일 ID
- `user_id`: 소유자 ID
- `purpose_id`: 연결된 목적 ID
- `title`: 할일 제목
- `description`: 상세 설명
- `priority`: 우선순위 (1: 낮음, 2: 보통, 3: 높음)
- `sort_order`: 같은 칸 내 정렬 순서
- `is_done`: 완료 여부
- `created_at`: 생성 시각
- `updated_at`: 수정 시각
- `completed_at`: 완료 시각

## 🔒 보안

- Row Level Security(RLS) 활성화
- 사용자는 자신의 데이터만 접근 가능
- `anon` public key 사용 (service_role key는 사용하지 않음)
- 모든 데이터베이스 작업은 `auth.uid()` 검증을 거침

## 📤 GitHub Pages 배포 가이드

**자세한 배포 방법**: [`DEPLOY.md`](./DEPLOY.md) 참고

### 간단 요약

```bash
# 1. 새 저장소 생성 및 파일 복사
mkdir ~/todo && cd ~/todo
cp index.html app.js styles.css supabase.sql README.md .

# 2. Git 초기화 및 Push
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/todo.git
git push -u origin main

# 3. Settings > Pages에서 배포 활성화
# Branch: main, Folder: / (root)
```

## 📂 파일 구조

```
todo/
├── index.html          # 메인 HTML
├── app.js             # JavaScript 로직 (32KB)
├── styles.css         # 스타일시트 (14KB)
├── supabase.sql       # DB 스키마 및 RLS 정책
├── README.md          # 프로젝트 문서
├── DEPLOY.md          # 배포 가이드
├── SETUP_GUIDE.md     # Supabase 설정 가이드
└── WORKFLOW.md        # 개발 워크플로우
```

## 🙏 기여

이슈와 Pull Request는 언제나 환영합니다!

## 📄 라이선스

교육 목적의 실습 프로젝트입니다. 자유롭게 사용 및 수정 가능합니다.

## 🔗 참고 문서

- [Supabase 공식 문서](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [GitHub Pages 가이드](https://docs.github.com/pages)

---

**Made with ❤️ using Supabase and GitHub Pages**
