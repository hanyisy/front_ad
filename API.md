# 앞광고 베타

정적 사이트 루트에 index.html과 CSS, JS, PNG, WOFF2, 라이선스 파일을 함께 배치한다. 개발 시 이 디렉터리에서 `python -m http.server 8000 --bind 127.0.0.1`로 실행한다. 빌드와 환경 변수는 필요 없다.

## 연결 계획

app.js의 api.read/save는 브라우저별 front_ad_v1 상태를 사용한다. 서버 전환 시 비동기 조회와 다음 개별 변경 요청으로 교체한다. 현재 네트워크 API는 호출하지 않는다.

| 경로 | 데이터 |
|---|---|
| GET /ads | media, target, type, cat, keywords, fresh, archived, sort로 필터링 |
| POST /ads | title, media, target, type, cat, keywords 및 외부 HTTPS 주소 image, video, frame, url. 소재 하나 이상 필요 |
| PUT /ads/{id}/reaction | 사용자별 liked, boost, keep. 서버에서 likes, hype 집계 |
| GET 또는 POST /ads/{id}/comments | 댓글 목록 또는 본문 |
| GET /notifications | 신규 등록 목록 |
| POST /simulations/draw | 종료 광고 제외 후 1 + likes + 3 × hype 가중 추첨. id와 shown 반환 |
| GET /stats | 광고별 확률 및 모의 송출 수 |

유료광고는 구매 지면, 이용자추천은 이용자 발굴, 창작자지원은 창작물 홍보, 랜덤뽑기광고는 추첨 지면 분류다. 베타에서는 네 유형 모두 같은 모의 추첨에 참여한다. 실제 송출, 결제, 정산, 계정 및 파일 저장은 지원하지 않는다. 외부 플랫폼의 임베드 제한에 따라 재생이 차단될 수 있다. 공개 접수 전 허용 도메인 검증, 콘텐츠 심사, 사용자 인증과 중복 반응 제어가 필요하다.
