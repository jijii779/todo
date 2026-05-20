# 배포 가이드

## GitHub Pages 배포 방법

이 Todo 앱을 GitHub Pages로 배포하여 온라인에서 사용할 수 있습니다.

### 🎯 배포 개요

- **배포 플랫폼**: GitHub Pages (무료)
- **백엔드**: Supabase (무료 티어)
- **필요 파일**: `index.html`, `app.js`, `styles.css`, `supabase.sql`

---

## 📋 사전 준비사항

### 1. GitHub 계정
- https://github.com 에서 계정 생성

### 2. Supabase 프로젝트 설정
현재 코드에 포함된 Supabase 인스턴스를 그대로 사용하거나, 새로 생성할 수 있습니다.

#### 새 Supabase 프로젝트 생성 시:
1. https://supabase.com 에서 프로젝트 생성
2. `supabase.sql` 파일의 내용을 SQL Editor에서 실행
3. `app.js` 파일의 `SUPABASE_URL`과 `SUPABASE_ANON_KEY` 수정

---

## 🚀 배포 단계

### Step 1: 저장소 생성

```bash
# 1. GitHub에서 새 저장소 생성
# - 저장소 이름: todo (또는 원하는 이름)
# - Public으로 설정
# - README, .gitignore, license는 추가하지 않음

# 2. 로컬에서 새 디렉토리 생성
mkdir ~/todo
cd ~/todo

# 3. 필요한 파일만 복사
cp /path/to/this/project/index.html .
cp /path/to/this/project/app.js .
cp /path/to/this/project/styles.css .
cp /path/to/this/project/supabase.sql .
cp /path/to/this/project/README.md .
```

### Step 2: Git 초기화 및 Push

```bash
# Git 초기화
git init
git add .
git commit -m "Initial commit: Todo Pulse Board"

# GitHub 저장소 연결 (본인의 username으로 변경)
git branch -M main
git remote add origin https://github.com/jijii779/todo.git
git push -u origin main
```

### Step 3: GitHub Pages 활성화

1. GitHub 저장소 페이지 접속
2. **Settings** 탭 클릭
3. 왼쪽 메뉴에서 **Pages** 클릭
4. **Source** 설정:
   - Branch: `main`
   - Folder: `/ (root)`
5. **Save** 클릭
6. 약 1-2분 후 배포 완료

### Step 4: 소셜 로그인 설정 (Google, GitHub)

Supabase Dashboard > Authentication > Providers:

#### Google OAuth 설정
1. **Google** provider 클릭
2. Enable 토글 활성화
3. Google Cloud Console에서:
   - 프로젝트 생성
   - OAuth 2.0 클라이언트 ID 생성
   - 승인된 리디렉션 URI 추가:
     ```
     https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback
     https://jijii779.github.io/todo/
     ```
4. Client ID와 Client Secret을 Supabase에 입력
5. Save

#### GitHub OAuth 설정
1. **GitHub** provider 클릭
2. Enable 토글 활성화
3. GitHub Settings > Developer settings > OAuth Apps:
   - New OAuth App 생성
   - Authorization callback URL:
     ```
     https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback
     ```
4. Client ID와 Client Secret을 Supabase에 입력
5. Save

> ⚠️ **중요**: 소셜 로그인 없이 이메일/비밀번호만 사용하려면 이 단계를 건너뛰어도 됩니다.

### Step 5: 접속 확인

```
https://jijii779.github.io/todo/
```

---

## 🔒 보안 설정 (중요!)

### Supabase Row Level Security (RLS) 설정

GitHub Pages는 모든 코드가 공개되므로, Supabase RLS 정책이 **반드시** 활성화되어야 합니다.

#### 1. RLS 활성화 확인

Supabase Dashboard > Authentication > Policies에서:

**purposes 테이블:**
```sql
-- SELECT 정책
CREATE POLICY "Users can view own purposes"
ON purposes FOR SELECT
USING (auth.uid() = user_id);

-- INSERT 정책
CREATE POLICY "Users can insert own purposes"
ON purposes FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- UPDATE 정책
CREATE POLICY "Users can update own purposes"
ON purposes FOR UPDATE
USING (auth.uid() = user_id);

-- DELETE 정책
CREATE POLICY "Users can delete own purposes"
ON purposes FOR DELETE
USING (auth.uid() = user_id);
```

**tasks 테이블:**
```sql
-- SELECT 정책
CREATE POLICY "Users can view own tasks"
ON tasks FOR SELECT
USING (auth.uid() = user_id);

-- INSERT 정책
CREATE POLICY "Users can insert own tasks"
ON tasks FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- UPDATE 정책
CREATE POLICY "Users can update own tasks"
ON tasks FOR UPDATE
USING (auth.uid() = user_id);

-- DELETE 정책
CREATE POLICY "Users can delete own tasks"
ON tasks FOR DELETE
USING (auth.uid() = user_id);
```

#### 2. 이메일 인증 설정

Supabase Dashboard > Authentication > Providers:
- **Email** provider 활성화
- Confirm email: OFF (개발 편의를 위해)

---

## 📝 파일 구조

```
todo/
├── index.html          # 메인 HTML 파일
├── app.js             # JavaScript 로직
├── styles.css         # 스타일시트
├── supabase.sql       # 데이터베이스 스키마
├── README.md          # 프로젝트 설명
└── DEPLOY.md          # 이 파일
```

---

## 🛠️ 업데이트 방법

코드 수정 후 배포하기:

```bash
# 변경사항 커밋
git add .
git commit -m "Update: 기능 설명"
git push

# GitHub Pages가 자동으로 재배포 (1-2분 소요)
```

---

## 🐛 트러블슈팅

### 1. 페이지가 로드되지 않음
- GitHub Pages 배포 상태 확인: Settings > Pages
- 브라우저 콘솔에서 에러 확인 (F12)

### 2. Supabase 연결 실패
- `app.js`의 `SUPABASE_URL`과 `SUPABASE_ANON_KEY` 확인
- Supabase 프로젝트가 활성화되어 있는지 확인
- 브라우저 네트워크 탭에서 API 요청 확인

### 3. 로그인은 되지만 데이터가 안 보임
- Supabase RLS 정책 확인
- SQL Editor에서 수동으로 데이터 조회 테스트:
  ```sql
  SELECT * FROM purposes;
  SELECT * FROM tasks;
  ```

### 4. CORS 에러
- Supabase는 모든 origin 허용하므로 CORS 에러는 발생하지 않아야 함
- 만약 발생 시 Supabase Dashboard > Settings > API 에서 확인

---

## 🌟 추가 개선 사항

### Custom Domain 연결 (선택사항)

1. 도메인 구입 (예: Namecheap, GoDaddy)
2. DNS 설정에 CNAME 레코드 추가:
   ```
   CNAME: www
   Value: jijii779.github.io
   ```
3. GitHub Pages에서 Custom domain 설정

### PWA 변환 (선택사항)

앱처럼 설치 가능하게 만들기:

1. `manifest.json` 생성
2. Service Worker 추가
3. `index.html`에 manifest 링크 추가

---

## 📞 지원

- **Supabase 문서**: https://supabase.com/docs
- **GitHub Pages 문서**: https://docs.github.com/pages
- **이슈 리포트**: https://github.com/jijii779/todo/issues

---

## ✅ 배포 체크리스트

- [ ] GitHub 저장소 생성
- [ ] 파일 복사 및 Git push
- [ ] GitHub Pages 활성화
- [ ] Supabase RLS 정책 확인
- [ ] 이메일 인증 설정 확인
- [ ] 배포된 URL 접속 테스트
- [ ] 로그인/회원가입 테스트
- [ ] 할일 추가/수정/삭제 테스트
- [ ] 드래그앤드롭 테스트
- [ ] README.md에 라이브 URL 추가

배포 완료! 🎉
