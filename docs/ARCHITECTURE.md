# 1.1.vWorld 기술 설계

## 2026-12-28 · 0A-R 추가 검수

종목은 홈의 두 전광판과 해당 편성표에 적용하고 탐색·아카이브에서는 해당 목록에 적용한다. 순번은 예시로 표시한다. 기존 정사각형 예시의 전체 영역을 유지하고 여백만 흐린 배경으로 채운다. 별도 제작한 SVG에는 viewBox를 적용한다. 정적 예시 외 실제 광고 메타데이터와 플레이어는 연결하지 않는다.

[원본](PROJECT_SPEC.md) §1–17의 확정 정책을 적용하는 설계안이다. 업체, 프레임워크, 테이블 세부 구조는 미채택 상태다. 실제 인프라와 API는 아직 없다.

## 현재와 목표

기준 커밋 46ed9f0의 index.html, style.css, app.js는 로컬 시제품이다. 화면 흐름과 반응형 구성은 재사용 후보지만 보라색, 신청 즉시 목록 반영, 단순 fresh 플래그, 종료 전용 아카이브, 단일 선택 필터, 임의 HTTPS 프레임, 유료 예시, 브라우저 가중 추첨은 출시 기준과 맞지 않는다. API.md의 모의 추첨 공식을 운영 규칙으로 이관하지 않는다. 샘플과 localStorage 기록은 공개 DB로 자동 가져오지 않는다.

## 0A 적용 범위 · 2026-12-28

저장소 루트의 정적 HTML/CSS/JS와 기존 폰트·아이콘·예시 이미지로 구성했다. 로고와 파비콘은 apps/web/public/brand 원본 경로를 참조한다. #home, #explore, #archive, #community 화면은 동일한 예시 데이터를 공유한다. 일반·신규 인덱스는 독립적이며 종목 변경 시 초기화한다. 순서 확인용 앞뒤 버튼은 중앙 편성을 변경하지 않는다. 첫 인사 닫기 상태만 기기에 저장한다.

실제 계정·서버·파일 전송·외부 플레이어는 없다. 0A에서 신청은 정책 안내만 제공한다. 직접 첨부 자격은 본인 제작과 권리 확보를 모두 요구한다. 타인의 광고는 공식 링크와 허용된 임베드만 지원할 예정이다.

## 구성 제안

브라우저 → 기존 도메인의 독립 서브도메인 → 정적 화면 및 공개 상세 HTML → 동일 출처 /v1 API → PostgreSQL

- React + TypeScript 정적 화면과 서버에서 공개 광고의 HTML 메타데이터를 제공하는 경량 API를 제안한다. 공개 상세에는 canonical, OG, 허용 이미지 또는 기본 카드, 승인 항목 전용 XML 사이트맵을 제공한다. 검색 파라미터 중복 색인을 제어한다.
- Cloudflare Pages/Workers Free와 Supabase Free의 PostgreSQL·관리자 인증은 후보로만 둔다. Sites를 쓸 경우 도메인·API 연결·세션 보호·공개 메타데이터·비용 차단·롤백 요건을 먼저 확인한다. 저장소 연결만으로 운영 배포가 되지 않는다.
- 단일 API 안에서 업무별 모듈을 구분한다. DB가 심사·권리·회차·편성의 기준이다. 사용자 화면은 DB에 직접 쓰지 않는다. 서버에서 역할과 소유권을 확인하고 DB 권한 및 행 단위 정책으로 접근을 재제한한다.
- 요청 시각으로 활성 슬롯을 판정하고 예약 작업은 집계·정리 등에 사용한다. 무료 작업이 중지돼도 만료된 권한을 허용하지 않는다. 공개 목록은 페이지 단위 캐시, 개인 응답은 저장 금지. 재생 직전에는 최신 권한과 중단 상태를 확인한다.

## 제안 디렉터리

아래는 향후 배치도다. 확정 브랜드 원본 5종은 `apps/web/public/brand/`에 먼저 등록했으며, 기존 시제품 코드는 이동하거나 변경하지 않았다.

~~~text
front_ad/
  AGENTS.md
  docs/                         원본, 계획, 설계, 진행, 이력, QA
  apps/web/
    public/                     확정 브랜드 자산과 자체 안내 이미지
      brand/                    확정 로고 SVG/PNG, 파비콘 SVG/PNG/ICO (등록 완료)
    src/pages/                  홈, 탐색, 상세, 신청, 내 신청, 편성, 커뮤니티, 관리자
    src/features/               전광판, 필터, 플레이어, 제안, 반응
  apps/api/src/
    routes/                     public, guest, admin
    modules/                    archive, review, rights, community, rounds, schedule, metrics
    jobs/                       집계, 만료 정리, 재실행 방지
  packages/contracts/           API 자료형, 상태, 후속 연결 인터페이스
  packages/policies/            권리, 편성 자격, 사용량 제한
  db/migrations/                순서가 있는 스키마와 제약
  db/fixtures/                  비식별 시험 자료
  tests/                        unit, integration, e2e, accessibility, limits
  ops/                          배포, 비용 검증, 중단, 복원 절차
~~~

## 데이터베이스 논리 모델

§12의 이름을 기준으로 한다. 각 독립 엔티티는 id 기본키, 연결은 외래키, 다대다 연결은 복합 고유키를 둔다. 변경 시각은 UTC, 기간은 시작 포함·종료 제외다. 공개 조회는 허용된 필드만 반환한다.

| 영역 | 테이블과 핵심 관계 | 보호 규칙 |
|---|---|---|
| 비회원·운영자 | actors(id, kind), guest_sessions(actor_id, token_hash, expires_at, revoked_at), submission_tokens(submission_id, scope, token_hash, expires_at), admin_roles, audit_logs | 조회·수정 권한 분리, 토큰 원문 미보관, 운영자 MFA, 회원 연결 지점만 예약 |
| 광고·소재 | creatives(id, public_slug, first_published_at, active_version_id), creative_versions(id, creative_id, revision_no, source_url, click_url, status), media_assets(version_id, kind, origin, ratio, duration, validation) | 국가·언어판마다 독립 광고 ID. 같은 판의 교체본은 새 심사 버전으로 보관. 승인 전 공개본 덮어쓰기 방지 |
| 큐레이션·권리 | curation_records(creative_id, visibility, original_date, precision, source, embed_policy), verified_claims, rights_grants(version_id, scope, channel, territory, valid_from, valid_to, revoked_at, evidence_ref) | 정보 공개·권리자 확인·임베드·파일 보관/재생·자체 송출·외부 송출·유료 계약 각각 독립. 증빙 별도 비공개 |
| 신청·검토 | submissions(actor_id, version_id, delivery_type, requested_window, status), reviews(submission_id, reviewer_id, reason, decision_at), reports, notifications | 연락처 선택·분리 보관, 긴급 중단·이의·재검토·결과 조회 이력 |
| 분류 | taxonomy_terms(axis, name), aliases, creative_terms, creative_languages, creative_regions, tag_suggestions | 축 안 OR, 축 사이 AND. 원어·제작국·대상국과 권리 지역을 분리. 태그로 권한 확대 금지 |
| 광고 관계 | creative_groups, creative_group_members, creative_variant_suggestions, campaign_series, creative_relations | 동일 캠페인 버전, 다른 연도·시즌, 유사 주제를 구별. 언어판별 공개·권리·반응·편성 독립 |
| 사실·정정 | creative_credits, credit_entities, creative_facts, fact_sources, creative_revision_proposals, creative_revisions | 사실·출처·정밀도·승인 전후·사유 기록. 복구도 새 이력. 기여 내역의 민감 정보 제거 가능 |
| 중복·출처 | duplicate_candidates, creative_merges(old_id, canonical_id), link_reports, source_link_suggestions | 플랫폼 ID·정규 URL로 후보 제시 후 수동 병합. 예전 URL 유지, 댓글·태그·킵·관계 검토. 권리·실측·보상 자동 합산 금지 |
| 커뮤니티 | community_folders, posts, comments(actor_id, creative_id 또는 post_id, parent_id), blocks, favorites | 댓글 대상 하나만, 본인 세션 또는 전용 토큰 확인. 비회원 킵은 기기 범위 제안. 공식 투표 분리 |
| 선정 | recommendation_rounds, votes, creator_programs, lottery_rounds, entries, draw_results | 회차에 규칙 스냅샷과 마감 시각 저장. 참여 제한은 확정 규칙대로 복합 고유키 적용. 추첨 실행은 회차별 1건, 순위와 후보 중복 금지 |
| 응원 | reactions(actor_id, creative_id, round_id, kind), hype_rounds, hype_rewards(round_id, version_id, status, slot_id) | 반응 종류별 중복 방지, 허용 횟수 별도 검증. 승인된 무료 보상만 슬롯에 연결 |
| 송출 | channels(world, category, mode), slots(channel_id, creative_version_id, delivery_type, start_at, end_at, status, rights_scope), delivery_sessions, delivery_events(event_key, slot_id, surface, event_type), daily_metrics | 전체 종목도 명시적 채널 키 부여. 확정·진행 슬롯은 같은 채널 시간 겹침 배제. 이벤트 키 고유, 화면별 집계 |

원본 공개일은 연·월·일·미상과 근거를 보존하며 등록일·최초 공개 승인일·실제 송출일과 구분한다. 검색 인덱스는 공개 상태와 최초 공개일, 분류 역방향 연결, 채널별 시간, 회차별 후보 및 만료 시각에 우선 둔다. 한국어 부분 검색은 실제 데이터로 실행 계획을 확인한 뒤 무료 DB 범위에서 선택한다. 파일 본문은 DB에 두지 않는다.

## 처리 흐름과 API 경계

1. 공개 GET /v1/creatives, /{id}, /{id}/variants, /{id}/related, /v1/taxonomy는 승인된 사실과 허용된 링크만 제공한다. 랜덤 발견은 공개 ID 표본에서 한 건을 열며 응모·보상을 만들지 않는다.
2. 비회원 신청·조회·댓글·제안·신고·투표·응모·반응은 세션과 요청별 권한을 검증한다. Secure, HttpOnly, SameSite 쿠키와 CSRF 방어, 요청 제한, 재시도 중복 방지 키를 적용한다. 신청 비밀 토큰은 URL·로그에 남기지 않는다.
3. 신청은 DRAFT → SUBMITTED → REVIEW → APPROVED 또는 REJECTED로 진행한다. 소재 변경 시 재심사한다. 관리자 전용 경로에서 정정·병합·권리 확인·철회·EXPIRED/SUSPENDED를 처리한다. 모든 상태 전이는 이전 상태와 권한을 서버가 검사한다.
4. 링크는 HTTPS·공식 출처·목적지·리디렉션을 검토한다. 임의 HTML 실행을 금지하고 허용된 플랫폼 ID로 공식 플레이어만 구성한다. 불명확하면 공식 링크만 제공한다. 서버 요청 위조·스크립트 삽입 방어와 CSP·CORS를 적용한다. 권리 확보 이미지도 승인·용량·실제 형식 검증 후에만 저장한다.
5. 회차는 OPEN → CLOSED → ELIGIBILITY_LOCKED → SELECTED → PUBLISHED 순서다. 추천은 공개 투표 기준, 창작자 지원은 공개 심사 기준, 추첨은 적격 후보 고정 후 서버 보안 난수로 중복 없이 선정한다. 트랜잭션으로 회차 잠금과 결과 저장을 묶는다. 재실행 시 기존 결과를 반환한다. 철회 시 공지된 예비 순서만 사용한다.
6. PAID는 비활성, RECOMMENDED·CREATOR·LOTTERY만 무료 대상이다. NEW는 최초 공개 기준의 독립 모드다. 수정·재승인·중복 등록이 신규 기간을 연장하지 않는다. 인기 점수로 신규 노출이나 추첨 확률을 바꾸지 않는다. 유효 반응은 무료 추가 편성 심사에만 사용한다.
7. 슬롯은 RESERVED → CONFIRMED → LIVE → COMPLETED 또는 CANCELED로 관리한다. PostgreSQL 시간 범위 배제 제약과 트랜잭션으로 보상 포함 충돌을 막는다. GET /v1/channels/{id}/now 및 /schedule은 기본 KST로 표시할 UTC 시각을 제공한다. 권한이 불명확하거나 빈 슬롯이면 자체 안내만 표시한다.
8. POST /v1/delivery/sessions 및 /events는 단기 세션으로 실측을 구분한다. 선택된 전광판만 무음 재생하고 자동 재생 실패 시 수동으로 전환한다. 편성·유효 노출·재생·완료·사용자 클릭·다시 보기를 구별하고 플랫폼에서 알 수 없는 값은 측정 불가로 표시한다.

## 후속 연결 계약만 준비

| 서버 기본 차단 항목 | 향후 입력과 결과 |
|---|---|
| 회원가입 | actor_id, 소유권 증명, 명시적 동의 → 선택적 회원 연결 |
| PG | 의뢰·예약 참조 ID → 별도 결제 상태. 유료 예약도 비활성 |
| 자동 정산 | 계약·사이트 ID와 검증 집계 → 정산 검토 상태. 지표 0이면 보류 |
| 외부 광고 네트워크 | site_id, 허용 채널, 소재별 외부 권한 → 편성 응답 계약 |
| 대용량 영상 | 미디어 종류와 원본 참조 → 허용 재생 방식 |

베타에는 상세 금융·회원·제휴 테이블, 벤더 SDK, 미사용 키, 모의 결제 버튼을 만들지 않는다. 공식 영상 임베드와 타 사이트로의 광고 재송출을 구분한다.

## 예상 문제와 운영 대책

| 위험 | 대응과 확인 기준 |
|---|---|
| 자동 과금 또는 공용 계정 한도 소진 | 공식 약관·계정 플랜·공유량·초과 동작·초기화 시각을 기록한다. 공급자 차원의 과금 차단이 불명확하면 사용하지 않는다. R2·유료 체험·자동 충전도 동일 기준 적용 |
| 사용량 지연·측정 장애 | §13-A 가안대로 70% 경고, 85% 업로드 제한, 95% 선택 쓰기 중지, 100% 또는 측정 불가 시 의존 기능 중단. 정적 안내, 신고·철회 우선, 복구 확인 후 재개. 무한 재시도 금지 |
| 철회 후 캐시 잔존 | 재생 중단 신호·캐시 무효화·짧은 재검증 주기와 만료 상한 적용. 상태 미확인 시 재생 차단. 철회부터 중단까지 시간을 측정 |
| 세션 초기화·봇·표 조작 | 서버 제한·중복 제약·수동 심사·감사 기록. 비회원 1인 1표를 보장한다고 표시하지 않음 |
| 개인정보·저작권·지역 제한 | 최소 수집·보존 기한·삭제 및 백업 복원 후 철회 재적용. 월드 송출 범위 불확실 시 제외. 공개 전 관할별 법률 검토 |
| 기존 사이트 중단 | 기존 레코드와 메일·인증서 상태를 확인하고 승인된 호스트만 변경. 이전 설정 복구와 정적 안내 전환을 사전 훈련 |

### 0A 검수 반영 · 전광판 조작부

상단 프레임의 순번과 총수는 종목별 예시 목록 기준이다. 이미지 아래 caption에 제목과 이전·다음 버튼을 두고 다음 편성은 별도 줄에 표시한다. 1F에서는 이미지와 caption 사이에 시간·진행률 및 일시 정지·전체 화면 조작부를, 1H에서는 caption 다음에 반응 영역을 배치한다. 서버와 연결되기 전에는 빈 버튼이나 추정 수치를 표시하지 않는다. 내부 이동은 오른쪽 화살표, 외부 이동은 우상향 화살표로 구분한다.

## UX-01 · 검수 후 화면 설계 보완 (승인, 0A 개선 구현 보고·재검수 대기)

- 기존 정적 0A 구조·브랜드 원본을 재사용한다. 일반/신규 전광판의 프레임·표시 영역은 구별하되 공통 컴포넌트/상태 계약을 사용한다. 소재/공식 임베드와 서비스 조작 영역을 분리한다. 모드·종목·개인 탐색 위치를 중앙 편성 상태와 분리하며, 미연결 진행률/반응 수를 생성하지 않는다. 1F에서 실제 편성·선택 재생/무음/정지·전체 화면, 1H에서 반응과 통계를 연결한다.
- 탐색·아카이브 공통 필터 컴포넌트는 축별 복수 선택 OR/축 간 AND, 개별 제거, 정렬과 결과 개수를 지원하도록 설계한다. 매체/형식/대상/분야/참여 유형/편성 모드 구분, 국가·언어·연도·버전 메타데이터를 이용한다. 원본 비율 유지 및 허용 썸네일/링크, 고유 공개 상세 URL과 메타데이터는 기존 1D 설계에 연결한다. 빠른 상세 팝업은 별도 개인 탐색 상태로 유지한다.
- 신청 유형 선택·권리 확인·미리보기는 0B에서 UI만 구성하고 1C 권한·심사·비용 검증 전 실제 업로드/공개는 금지한다. 커뮤니티 작성/검색/댓글은 1E, 참여 선정은 1G. 회원 전용 기능의 차단과 인프라 기준은 유지한다.
- 디자인 상세는 [기획서 부록 A](PROJECT_SPEC.md), 단계별 완료 조건은 [UX-01 추적표](DEVELOPMENT_PLAN.md), 검증은 [QA](QA_CHECKLIST.md)를 참조한다. e56a4ba에서 모드별 색·순번·소재 외부 조작부 및 모바일 UI를 개선했다는 기존 구현 기록은 유지한다. 0A-R에서는 새 인프라나 기술 스택 전환 없음. 기존 0A 스크린샷을 보존하고 이후 캡처를 별도 관리한다.
