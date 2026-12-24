# 책결

읽은 책을 책장에 꽂고, 별점과 한줄평, 감상문을 남기고, 그 기록과 연령대, 취향으로 다음 책을 추천받는 독서 노트입니다.

## 실행

빌드 과정이 없습니다. 폴더를 정적 서버로 열면 됩니다.

```bash
python3 -m http.server 8000
```

이렇게 열면 기록은 그 브라우저의 localStorage에만 저장되고, Claude 기능은 숨겨집니다. claude.ai 아티팩트로 열면 계정별 비공개 저장소와 Claude 추천을 쓸 수 있습니다.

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
| `test/reco.test.js` | 추천 목록과 추천 로직 검사 |

## 테스트

```bash
node test/reco.test.js
```
