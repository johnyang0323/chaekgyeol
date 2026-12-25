# 책결

읽은 책을 책장에 꽂고, 별점과 한줄평, 감상문을 남기고, 그 기록과 연령대, 취향으로 다음 책을 추천받는 독서 노트입니다.

## 실행

빌드 과정이 없습니다. 폴더를 정적 서버로 열면 됩니다.

```bash
python3 -m http.server 8000
```

로그인하지 않으면 기록은 그 브라우저의 localStorage에만 저장됩니다. Supabase를 연결하면 이메일 계정으로 로그인해 여러 기기에서 같은 책장을 쓸 수 있습니다. claude.ai 아티팩트로 열면 계정별 비공개 저장소와 Claude 추천을 쓸 수 있습니다.

## Supabase 계정

이메일과 비밀번호로 가입하고, 메일의 링크를 눌러 인증해야 로그인됩니다.

1. `supabase/migrations`의 SQL을 프로젝트에 적용합니다. 행 수준 보안(RLS)으로 각자 자기 책만 읽고 쓸 수 있습니다.
2. Authentication 설정에서 Email 로그인과 Confirm email을 켭니다.
3. URL Configuration의 Site URL과 Redirect URLs에 사이트 주소(`https://johnyang0323.github.io/chaekgyeol/`)를 넣습니다.
4. `config.js`에 프로젝트 주소와 publishable 키를 넣습니다. 이 키는 공개되어도 되지만, secret 키나 service_role 키는 절대 넣지 마세요.

Supabase 기본 메일 발송은 시간당 2통이고 프로젝트 팀원 주소로만 갑니다. 다른 사람도 가입하게 하려면 Custom SMTP를 설정해야 합니다.

`config.js`를 비워 두면 계정 기능이 꺼집니다.

## GitHub Pages 배포

저장소의 Settings > Pages에서 Source를 `Deploy from a branch`, 브랜치를 `main`, 폴더를 `/ (root)`로 고르면 됩니다. 이후 `main`에 올릴 때마다 자동으로 다시 배포됩니다. 비공개 저장소에서는 GitHub 유료 요금제가 필요합니다.

## 파일

| 파일 | 내용 |
| --- | --- |
| `index.html` | 화면 구조 |
| `style.css` | 모양, 다크 모드 |
| `books.js` | 추천 목록 112권과 분야, 주제, 연령대 분류 |
| `reco.js` | 추천 점수와 추천 이유 계산 |
| `app.js` | 저장, 화면, 편집, Claude 연동 |
| `config.js` | Supabase 프로젝트 주소와 공개용 키 |
| `cloud.js` | Supabase 로그인과 저장 통신 |
| `supabase/migrations/` | 테이블, 권한, RLS 정책 |
| `vendor/` | supabase-js 2.120.0 (MIT) |
| `test/reco.test.js` | 추천 목록과 추천 로직 검사 |

## 테스트

```bash
node test/reco.test.js
```
