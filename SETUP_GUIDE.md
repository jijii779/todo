# Todo Pulse Board - 완전 설정 가이드

이 문서는 Supabase 데이터베이스가 설정되지 않은 상태에서 처음부터 앱을 구동하는 전체 과정을 안내합니다.

## 현재 상태 확인

### 로컬 서버 상태
- HTTP 서버가 **포트 8765**에서 실행 중입니다
- 접속 URL: `http://localhost:8765/index.html`

### 앱 설정 상태
- `app.js`에 Supabase URL과 API 키가 이미 설정되어 있습니다
- Project URL: `https://fhqpwznhogbevlvmezhr.supabase.co`

## 문제 상황

Supabase 프로젝트에 **테이블이 생성되지 않은 상태**입니다. 아래 절차를 따라 테이블을 생성해야 합니다.

---

## 단계별 해결 방법

### 1단계: Supabase 대시보드 접속

1. 웹 브라우저에서 [Supabase 대시보드](https://app.supabase.com) 열기
2. 로그인 (계정이 없으면 회원가입)
3. **프로젝트 목록**에서 해당 프로젝트 찾기
   - Project ID가 `fhqpwznhogbevlvmezhr`인 프로젝트
   - 또는 URL이 `https://fhqpwznhogbevlvmezhr.supabase.co`인 프로젝트

### 2단계: SQL Editor 열기

1. 좌측 사이드바에서 **SQL Editor** 메뉴 클릭
2. 또는 직접 URL 접속:
   ```
   https://app.supabase.com/project/fhqpwznhogbevlvmezhr/sql
   ```
3. **"New query"** 버튼 클릭 (우측 상단 또는 중앙)

### 3단계: SQL 스크립트 실행

1. 프로젝트 폴더에서 `supabase.sql` 파일 열기
   ```bash
   # WSL 터미널에서
   cat /home/xpert/work/kosa-vibecoding-2026-2nd/src/exercise/jihye/day03/todo/supabase.sql
   ```

2. 파일 전체 내용을 복사 (Ctrl+A, Ctrl+C)

3. Supabase SQL Editor에 붙여넣기 (Ctrl+V)

4. **Run** 버튼 클릭 (또는 Ctrl+Enter)
   - 위치: 우측 하단 초록색 버튼

5. 결과 확인
   - ✅ 성공 시: "Success. No rows returned" 메시지
   - ❌ 실패 시: 빨간색 에러 메시지 (아래 트러블슈팅 참고)

### 4단계: 테이블 생성 확인

1. 좌측 사이드바에서 **Table Editor** 클릭

2. 다음 3개 테이블이 보여야 합니다:
   - `profiles`
   - `purposes`
   - `tasks`

3. 각 테이블 클릭하여 구조 확인:
   
   **purposes 테이블 예시**:
   | 컬럼 이름 | 타입 | 기본값 | NULL 허용 |
   |----------|------|--------|----------|
   | id | uuid | gen_random_uuid() | ❌ |
   | user_id | uuid | - | ❌ |
   | name | text | - | ❌ |
   | sort_order | integer | 0 | ❌ |
   | color | text | - | ✅ |
   | is_archived | boolean | false | ❌ |
   | created_at | timestamptz | now() | ❌ |
   | updated_at | timestamptz | now() | ❌ |

4. RLS(Row Level Security) 확인:
   - 각 테이블 상단에 "RLS enabled" 표시 확인
   - 초록색으로 활성화되어 있어야 함

### 5단계: 인증 설정 확인

이메일/비밀번호 로그인을 활성화합니다.

1. 좌측 사이드바에서 **Authentication** 클릭
2. **Providers** 탭 선택
3. **Email** 항목 찾기
4. 다음 설정 확인 및 변경:

   | 설정 항목 | 개발 권장값 | 프로덕션 권장값 |
   |----------|-----------|--------------|
   | Enable Email provider | ✅ ON | ✅ ON |
   | Confirm email | ❌ OFF | ✅ ON |
   | Secure email change | ❌ OFF | ✅ ON |
   | Secure password change | ❌ OFF | ✅ ON |

5. 변경 사항이 있으면 **Save** 버튼 클릭

### 6단계: 앱 접속 및 테스트

#### WSL 환경에서 브라우저 열기

Windows 브라우저를 WSL에서 실행:

```bash
# Edge 브라우저 사용
/mnt/c/Program\ Files\ \(x86\)/Microsoft/Edge/Application/msedge.exe http://localhost:8765/index.html &

# 또는 Chrome 사용
/mnt/c/Program\ Files/Google/Chrome/Application/chrome.exe http://localhost:8765/index.html &

# 또는 수동으로 브라우저를 열고 주소 입력
# http://localhost:8765/index.html
```

#### 앱 테스트 절차

1. **회원가입**
   - 상단 로그인 폼에서 이메일 입력 (예: `test@example.com`)
   - 비밀번호 입력 (최소 6자 이상)
   - **Sign Up** 버튼 클릭
   - "회원가입 요청을 보냈습니다" 메시지 확인

2. **로그인**
   - 같은 이메일/비밀번호 입력
   - **Sign In** 버튼 클릭
   - 로그인 성공 시 화면 변화:
     - 로그인 폼이 사라짐
     - "로그인됨" 표시
     - 칸반 보드가 나타남

3. **연결 상태 확인**
   - 우측 상단의 **Connection** 패널 확인:
     ```
     Supabase URL: https://fhqpwznhogbevlvmezhr.supabase.co
     Session: 인증됨
     Data: 3 목적 / 0 할일
     Error: 없음
     ```

4. **기본 데이터 확인**
   - 로그인하면 자동으로 3개의 기본 목적이 생성됨:
     - Work
     - Study
     - Personal
   - 칸반 보드에 3개 컬럼이 표시되어야 함

5. **할일 추가 테스트**
   - "Add New Task" 폼에서:
     - Title: `테스트 할일`
     - Purpose: `Work` 선택
     - Priority: `높음` 선택
   - **Add** 버튼 클릭
   - 카드가 "Work" 컬럼의 "높음" 레인에 나타나는지 확인

6. **데이터 저장 확인**
   - 브라우저를 새로고침 (F5)
   - 로그인 상태와 데이터가 유지되는지 확인

---

## 트러블슈팅

### 문제 1: "relation does not exist" 에러

**증상**: 로그인 후 "relation "purposes" does not exist" 에러

**원인**: 테이블이 생성되지 않음

**해결**:
1. 3단계로 돌아가 SQL 스크립트를 다시 실행
2. Table Editor에서 테이블 목록 확인
3. 브라우저 새로고침

### 문제 2: "Invalid API key" 에러

**증상**: 앱 로드 시 즉시 에러 표시

**원인**: `app.js`의 API 키가 잘못됨

**해결**:
1. Supabase 대시보드 > Settings > API
2. Project URL과 anon public key 확인
3. `app.js` 파일의 3-5번 줄 수정:
   ```javascript
   const SUPABASE_URL = "복사한 URL";
   const SUPABASE_ANON_KEY = "복사한 anon key";
   ```
4. 파일 저장 후 브라우저 새로고침

### 문제 3: "Email not confirmed" 에러

**증상**: 회원가입 후 로그인이 안 됨

**해결 방법 A** (빠름):
1. Authentication > Providers > Email
2. "Confirm email" 설정을 OFF로 변경
3. Authentication > Users에서 기존 사용자 삭제
4. 다시 회원가입

**해결 방법 B** (이메일 확인):
1. 가입 시 사용한 이메일 수신함 확인
2. "Confirm your mail" 제목의 메일 열기
3. 확인 링크 클릭
4. 앱에서 로그인

### 문제 4: 로그인은 되지만 목적이 생성되지 않음

**증상**: 로그인 후 "목적이 없습니다" 메시지

**원인**: RLS 정책 또는 초기 데이터 생성 실패

**해결**:
1. 브라우저 개발자 도구(F12) > Console 탭 열기
2. 빨간색 에러 메시지 확인
3. "permission denied" 에러인 경우:
   - SQL 스크립트를 다시 실행 (RLS 정책 재생성)
4. "unique constraint violation" 에러인 경우:
   - 이미 목적이 있는 상태 (Table Editor에서 확인)

### 문제 5: "Failed to fetch" 또는 네트워크 에러

**증상**: 앱이 로드되지 않거나 흰 화면

**원인**: HTTP 서버 문제 또는 CORS 에러

**해결**:
1. 서버 상태 확인:
   ```bash
   ps aux | grep "http.server"
   ```
2. 서버가 없으면 재시작:
   ```bash
   cd /home/xpert/work/kosa-vibecoding-2026-2nd/src/exercise/jihye/day03/todo
   python3 -m http.server 8765
   ```
3. `file://` 프로토콜로 열지 말고 `http://localhost:8765`로 접속

### 문제 6: 브라우저에서 localhost 접속 안 됨 (WSL)

**증상**: Windows 브라우저에서 localhost:8765가 열리지 않음

**해결**:
1. WSL IP 주소 확인:
   ```bash
   hostname -I
   ```
2. 출력된 IP 주소로 접속 (예: `http://172.x.x.x:8765/index.html`)

3. 또는 포트 포워딩 설정:
   ```bash
   # PowerShell (관리자 권한)에서 실행
   netsh interface portproxy add v4tov4 listenport=8765 listenaddress=0.0.0.0 connectport=8765 connectaddress=localhost
   ```

---

## 개발자를 위한 추가 정보

### 브라우저 개발자 도구 활용

문제 발생 시 F12를 눌러 개발자 도구를 열고:

1. **Console 탭**: JavaScript 에러 및 로그 확인
   - Supabase 에러 메시지
   - 네트워크 요청 실패

2. **Network 탭**: API 요청 모니터링
   - Supabase API 호출 상태
   - 401/403 에러: 인증 문제
   - 404 에러: 잘못된 엔드포인트
   - 500 에러: 서버 오류

3. **Application 탭**: 로컬 스토리지 확인
   - `supabase.auth.token` 키 확인
   - 토큰이 있으면 로그인 상태

### API 키 관리

현재 `app.js`에 하드코딩된 키를 환경 변수로 분리하려면:

1. `.env` 파일 생성 (프로젝트 루트):
   ```env
   VITE_SUPABASE_URL=https://fhqpwznhogbevlvmezhr.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

2. `app.js` 수정:
   ```javascript
   const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
   const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
   ```

3. Vite 같은 번들러 사용 필요

### 데이터베이스 직접 확인

Supabase 대시보드에서 데이터 직접 조회:

1. Table Editor > `purposes` 테이블 선택
2. 로그인한 사용자의 `user_id` 확인
3. 해당 사용자의 데이터만 표시되는지 확인

또는 SQL Editor에서:
```sql
-- 현재 인증된 사용자 ID
SELECT auth.uid();

-- 내 목적 조회
SELECT * FROM purposes WHERE user_id = auth.uid();

-- 내 할일 조회
SELECT * FROM tasks WHERE user_id = auth.uid();
```

---

## 요약: 빠른 체크리스트

- [ ] Supabase 프로젝트 생성됨
- [ ] SQL 스크립트 실행 완료
- [ ] `profiles`, `purposes`, `tasks` 테이블 존재 확인
- [ ] RLS 활성화 및 정책 생성 확인
- [ ] Email provider 활성화 확인
- [ ] `app.js`에 올바른 URL/키 설정
- [ ] HTTP 서버 실행 중 (포트 8765)
- [ ] 브라우저에서 `http://localhost:8765/index.html` 접속
- [ ] 회원가입 및 로그인 성공
- [ ] 기본 목적 3개 생성 확인
- [ ] 할일 추가/완료 테스트 성공

모든 항목이 체크되면 앱이 정상 작동합니다!

---

## 추가 도움이 필요한 경우

1. **Supabase 공식 문서**: https://supabase.com/docs
2. **Supabase Discord**: https://discord.supabase.com
3. **GitHub Issues**: 프로젝트에 문제 보고

또는 이 가이드의 트러블슈팅 섹션을 다시 확인하세요.
