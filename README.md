<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.png">
  <img alt="ssok — 눈과 뇌에 쏙 들어오는 한국어 UI 문구. 로그인이 성공적으로 완료되었습니다 → 로그인했어요" src="assets/hero-light.png" width="100%">
</picture>

**AI가 만든 어색한 한국어 UI 문구를, 한눈에 읽히는 자연스러운 문장으로 다듬는 에이전트 스킬입니다.**

<p>
  <a href="LICENSE"><img alt="라이선스: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square&amp;labelColor=555555"></a>
  <a href="#설치"><img alt="설치: npx skills" src="https://img.shields.io/badge/install-npx%20skills-111111?style=flat-square&amp;labelColor=555555"></a>
  <img alt="지원 에이전트: Claude Code, Codex, Cursor" src="https://img.shields.io/badge/agents-Claude%20Code%20%7C%20Codex%20%7C%20Cursor-111111?style=flat-square&amp;labelColor=555555">
</p>

<a href="#설치">설치</a> · <a href="#사용">사용</a> · <a href="#로컬-검사기">로컬 검사기</a> · <a href="#파일-구성">파일 구성</a> · <a href="#참고-자료-및-영감-sources--inspiration">참고 자료</a> · <a href="#english">English</a>

</div>

## 설치

```bash
npx skills add ee-juni/ssok
```

Claude Code, Codex, Cursor를 지원하는 Agent Skills 형식입니다. 작업할 프로젝트에서 위 명령을 실행하고 사용하는 에이전트를 선택하세요. 현재 디렉터리 아래 `ssok` 폴더에 로컬 사본이 있으면 `npx skills add ./ssok`로 설치할 수 있습니다.

## 수정 전후

| 화면 | 수정 전 | 수정 후 |
|---|---|---|
| 로그인 토스트 | 로그인이 성공적으로 완료되었습니다 | **로그인했어요** |
| 기능 안내 | 해당 기능은 현재 사용이 불가능합니다 | **지금은 이 기능을 사용할 수 없어요** |
| 프로필 안내 | 당신의 프로필을 업데이트하세요 | **프로필을 업데이트해 주세요** |
| 삭제 확인 | `{name}`을 삭제하시겠습니까? | **`{name}` 항목을 삭제할까요?** |

ssok은 버튼을 누르면 실제로 무슨 일이 일어나는지, 오류가 난 뒤 사용자가 무엇을 할 수 있는지부터 확인합니다. 화면과 코드를 함께 읽고 어색한 부분만 고칩니다. 이미 충분히 명확한 문구는 그대로 둡니다.

| 문맥 먼저 읽기 | 의미와 변수 보존 | 승인 후 반영 |
|---|---|---|
| 화면, 처리 코드, 번역 키를 함께 확인하고 제품의 말투와 용어를 따릅니다. | 사실관계, 번역 키, 변수, 태그를 지키며 약관과 동의 문구는 보호합니다. | 수정 전후 표를 제안하고, 사용자가 승인한 항목만 반영합니다. |

## 사용

문구를 검토할 화면, 파일 또는 번역 키를 요청에 넣어 주세요.

> ssok으로 한국어 초대 화면을 봐 줘. 초대 전송과 수락 문구를 구분해서 검토하고, 제안만 보여 줘.

> ssok으로 `locales/ko.json`의 `archive` 문구를 봐 줘. 화면과 처리 코드를 확인해서 의미가 분명한 수정은 바로 적용해 줘.

결과는 위치, 원문, 제안, 이유, 판정을 담은 표로 받습니다. **수정**은 고칠 문구, **유지**는 그대로 쓸 문구, **확인 필요**는 제품 동작이나 UI를 먼저 확인할 항목입니다. 기본은 제안을 검토한 뒤 승인한 항목만 반영하는 방식입니다. 팀에서 쓰는 말투나 용어가 있다면 [설정 예시](skills/ssok/references/register-glossary.md)를 참고하세요.

## 로컬 검사기

Node.js 18 이상에서 실행합니다. 검사기는 파일을 읽고 결과를 출력합니다.

```bash
node skills/ssok/scripts/check.mjs --help
node skills/ssok/scripts/check.mjs locales/ko.json
node skills/ssok/scripts/check.mjs --json copy.txt
node skills/ssok/scripts/check.mjs --compare /tmp/ko-before.json locales/ko.json
```

<details>
<summary>검사 결과, 종료 코드, 파일 탐색 방식 자세히 보기</summary>

UTF-8 파일을 읽습니다. JSON은 문자열 값을, 텍스트와 소스는 줄 번호를 유지하며 문구 후보를 살핍니다. JavaScript, TypeScript, JSX, TSX, Vue, Svelte, HTML, Markdown, YAML, Swift Strings, XML, Kotlin, Swift를 지원합니다. 소스와 마크업은 전체 문법을 해석하지 않으므로 주석, 문자열 경계와 렌더링은 사용처에서도 확인하세요.

문구 검사의 `review`는 고정 조사, 어미 혼용, 일부 번역투를 살펴보라는 표시입니다. `info`는 ‘만들어지다’처럼 문법에 맞으며 문맥에 따라 그대로 쓸 표현을 알립니다. `--compare`는 JSON 키별 또는 일반 텍스트 파일 단위로 자리표시자, ICU 분기, 태그 구조를 대조해 차이를 `difference`로 표시합니다.

- `0`은 검토 후보와 비교 차이가 없을 때입니다. `info`만 있어도 `0`입니다.
- `1`은 `review` 또는 `difference`가 있을 때입니다.
- `2`는 입력 오류입니다. 명시한 파일을 읽을 수 없을 때도 오류로 알립니다.

디렉터리를 순회할 때 이름이 점으로 시작하거나 `node_modules`인 하위 항목과 심볼릭 링크·미지원 형식·바이너리를 건너뜁니다. 직접 지정한 경로와 `--compare` 파일에는 숨김·`node_modules` 이름 조건을 적용하지 않습니다.

기본 출력에는 발견 이유와 위치가 나오고, 검사·건너뜀 파일 수는 stderr로 표시합니다. `--json`은 발견 이유를 `message`에 담습니다. 조사나 말투의 적합성, 수치와 사실의 보존, 실제 화면 동작은 사용처에서 확인합니다.

</details>

## 파일 구성

| 경로 | 내용 |
|---|---|
| [skills/ssok/SKILL.md](skills/ssok/SKILL.md) | 문구 수집부터 제안, 승인, 반영, 검증까지 |
| [skills/ssok/references/](skills/ssok/references/) | 의미 보존, 번역투, 컴포넌트, 표기, 말투와 용어, 판정 사례 |
| [skills/ssok/scripts/check.mjs](skills/ssok/scripts/check.mjs) | 의존성 없이 실행하는 읽기 전용 검사기 |
| [research/](research/) | 조사 보고서 네 편. 조사 당시의 근거 표기를 포함한 원본 |
| [assets/hero.html](assets/hero.html) | README 히어로 이미지 원본. 수정 후 `node assets/render.mjs`로 라이트·다크 이미지를 다시 만듭니다. 필요한 도구는 [render.mjs](assets/render.mjs) 상단에 있습니다. |

## 참고 자료 및 영감 (Sources & Inspiration)

`ssok`의 규칙, 문구 예시, 검사기 코드는 독립적으로 작성했습니다. 토스, 당근, 우아한형제들, Microsoft, 행정안전부를 비롯해 아래 조직 및 프로젝트와 제휴하거나 공식 승인을 받은 관계가 없습니다. 조사 보고서의 인용과 원출처 자료에는 해당 권리자의 조건이 적용됩니다.

| 출처 | 배운 점 |
|---|---|
| [Toss 앱인토스 하네스](https://github.com/toss/apps-in-toss-harness) | 화면 문구를 한데 모아 검토하고 승인받은 항목을 반영한다. |
| [말맛](https://github.com/WooeeKim/ux-writing-kr) | 기다림과 결제처럼 결과를 궁금해하는 순간에는 확인한 사실을 먼저 전한다. |
| [claudianus의 UX 라이팅 스킬](https://github.com/claudianus/toss-ux-writing-skill) | 피동과 부정을 고치기 전에 그 표현이 필요한 경우부터 확인한다. |
| [oh-my-design의 hangul](https://github.com/kwakseongjae/oh-my-design) | 검사에서 찾은 후보에 맥락을 대조하고, 수정이 없어도 검토를 마칠 수 있다. |
| [minjun0219의 UX 라이팅 스킬](https://github.com/minjun0219/skills) | 변수에 들어올 값이 달라지면 문장의 조사도 달라진다. |
| [ben-ux-writing](https://github.com/jaechi-factory/ben-ux-writing) | 요청을 받은 상태와 결과가 확정된 상태를 구분한다. |
| [agent-workflow-kit의 ko-ui-text](https://github.com/lhk0721/agent-workflow-kit) | 프로젝트 용어를 먼저 맞추고 여러 화면을 나누어 검토한다. |
| [cano721의 ai-harness](https://github.com/cano721/ai-harness) | 용어를 바꿀 때 단어의 경계와 뒤에 붙는 조사까지 살핀다. |
| [axmindforyou의 ux-writing-ko](https://github.com/axmindforyou/ux-writing-ko) | 오류 문구가 권하는 행동이 실제로 가능한지 확인한다. |
| [gayoung0316의 UX 라이팅 스킬](https://github.com/gayoung0316/ux-writing-skill) | 답에 따라 제안이 달라지는 질문만 남긴다. |
| [oobg의 UX 라이팅 스킬](https://github.com/oobg/agent-skills) | 화면의 버튼 이름을 바꾸면 보조 기술이 읽는 이름도 확인한다. |
| [NariP의 UX 라이팅 스킬](https://github.com/NariP/toss-ux-writing-skills) | 잘못된 입력을 다시 확인하라는 말로 줄여도 기존 오류의 원인은 남겨야 한다. |
| [ksanbal의 UX 라이팅 스킬](https://github.com/ksanbal/toss-ux-writing-skill) | 나가거나 뒤로 가기 어려운 흐름은 문구와 함께 UI를 검토한다. |
| [soilSpoon의 UX 라이팅 스킬](https://github.com/soilSpoon/skills) | 변경한 번역 키는 다른 언어 리소스 및 화면 호출부와 나란히 점검한다. |
| [interface-skills-ko](https://github.com/pyojeonglim/interface-skills-ko) | 일부만 성공했을 때는 가능한 경우 결과를 수량으로 드러낸다. |
| [douinc의 agent-skills](https://github.com/douinc/agent-skills) | 공식 가이드와 비교할 때 문구를 그대로 가져오는지 확인할 필요가 있다. |
| [nogada-stack](https://github.com/minji0214/nogada-stack), [rignore의 skills](https://github.com/rignore/skills), [genonai의 디자인 하네스](https://github.com/genonai/uiux-design), [project_hagom](https://github.com/KNY1029/project_hagom), [festa-frontend](https://github.com/greedy-team/festa-frontend) | 조사에서 유형을 비교한 사례다. 해당 자료의 요약과 권리 확인 범위는 UI 보고서에 있다. |
| [buzzwriter](https://github.com/teto0525/buzzwriter) | 조사 시 저장소가 비어 있어 규칙을 도출할 수 없었다. |
| [im-not-ai](https://github.com/epoko77-ai/im-not-ai) | 한 번만 나와도 살필 표현과 반복될 때 살필 표현을 구별한다. |
| [DaleSeo의 korean-skills](https://github.com/DaleSeo/korean-skills) | 문장 구조, 맞춤법, 표기 통일은 서로 다른 판단 기준을 쓴다. |
| [JellyBrick의 korean-prose-skill](https://github.com/JellyBrick/korean-prose-skill) | 번역 키를 따라가 표시 위치, 실행 조건, 변수, 이웃 문구를 확인한다. |
| [korean-ux-lint](https://github.com/sihosi95-glitch/korean-ux-lint) | 작은 로컬 CLI도 초벌 점검에 쓸 수 있다. |
| [es-hangul](https://github.com/toss/es-hangul), [조사 API](https://es-hangul.slash.page/docs/api/core/josa) | 조사 도우미를 쓸 때 실제 값과 설치 버전으로 결과를 확인한다. |
| [es-hangul 숫자·약어·괄호 논의](https://github.com/toss/es-hangul/pull/396), [약어를 넣은 `pick`](https://github.com/toss/es-hangul/pull/413), [괄호로 끝나는 값](https://github.com/toss/es-hangul/pull/419) | 값의 읽는 법과 맨 끝 글자가 어긋나는 입력을 따로 점검한다. |
| [josa-lint](https://github.com/smileowl50-jpg/josa-lint) | 조사와 다음 단어의 첫 글자를 구분하려면 조사 뒤 경계도 확인해야 한다. |
| [hanspell](https://github.com/9beach/hanspell), [백엔드 장애 논의](https://github.com/9beach/hanspell/issues/21) | 외부 맞춤법 검사 결과에 변수와 링크가 그대로 남았는지 살피고 실패도 확인한다. |
| [Bareun](https://bareun.ai), [교정 옵션](https://bareun.ai/docs/inside/revision/correct-error-options/), [교정 API](https://bareun.ai/docs/howtouse/api-correct/), [MCP 연결](https://bareun.ai/docs/howtouse/mcp/), [MCP 구현](https://github.com/gih2yun/bareun-mcp) | 전문어 사전과 검토가 필요한 교정 결과를 따로 둘 수 있다. |
| [Bareun API 비교](https://bareun.ai/docs/compare/spellcheck-apis/), [요금](https://bareun.ai/pricing), [이용약관](https://bareun.ai/terms), [개인정보 처리](https://bareun.ai/privacy) | 외부 교정 서비스의 제한과 자료 처리 방식은 로컬 검사기와 별도로 검토할 사항이다. |
| [bareunpy](https://github.com/bareun-nlp/bareunpy), [bareun-js](https://github.com/bareun-nlp/bareun-js) | 교정 서비스 호출은 로컬 문구 검사와 독립된 선택이다. |
| [토스의 라이팅 원칙](https://toss.tech/article/8-writing-principles-of-toss) | 한 문장을 줄인 뒤에도 제목과 본문이 같은 말을 하는지 살핀다. |
| [토스의 오류 문구 글](https://toss.tech/article/how-to-write-error-message) | 오류 문구의 정보량은 표시되는 위치와 사용자가 할 수 있는 일에 맞춘다. |
| [토스의 오류 메시지 시스템](https://toss.tech/article/introducing-toss-error-message-system) | 반복되는 오류를 묶고 원인이나 종료 시점을 모르는 경우를 따로 다룬다. |
| [앱인토스 UI·UX 가이드](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide) | 제한이나 손실을 문장 분위기로 가리지 않는다. |
| [당근 SEED Writing](https://seed-design.io/foundations/writing), [Voice and Tone](https://seed-design.io/foundations/voice-and-tone), [컴포넌트 문서의 소스](https://github.com/daangn/seed-design) | 필드, 배지, 토스트처럼 자리마다 필요한 정보량이 다르다. |
| [우아한형제들의 제민희 개발기](https://techblog.woowahan.com/23836/) | 제안 이유를 적용 조건에 연결하고 가이드 밖의 문제는 확인을 요청한다. |
| [GeekNews 소개](https://news.hada.io/topic?id=28869), [Product Makers Note #11](https://maily.so/makersnote/posts/d5rywkl4z1w) | 거래와 경고처럼 상황이 달라지면 같은 말투 안에서도 어조를 조절한다. |
| [Product Makers Note #21](https://maily.so/makersnote/posts/xyow3pw9r28) | 예외가 있는 규칙은 갈림길과 전후 예시로 풀어 쓴다. |
| [Brunch의 문구 교정 실험](https://brunch.co.kr/@ainote/275) | 표현만 훑는 검토에는 독자와 화면 역할을 파악하는 단계가 필요하다. |
| [stop-slop-ko](https://github.com/limleesol/stop-slop-ko), [slop-rewrite](https://github.com/byungjunjang/slop-rewrite), [글쓴이가 사용한 humanize-korean](https://brunch.co.kr/@ainote/275) | 산문 교정에 쓴 규칙을 UI의 판단 기준으로 삼으려면 화면의 역할을 따로 확인해야 한다. |
| [KB 고객언어 가이드 검색처](https://kbthink.com), [금융 앱의 말투 연구](https://koreascience.kr/article/JAKO202322957621664.pdf) | 보고서에서 발견했지만 본문을 확인하지 못한 자료로, 제품별 기본 말투의 근거로 사용하지 않았다. |
| [Microsoft 한국어 현지화 가이드](https://aka.ms/korean-styleguide) | 자리표시자의 값을 파악하고 번호 없는 서식 인수의 순서를 지킨다. |
| [KRDS 오류 패턴](https://www.krds.go.kr/html/site/global/global_07.html), [피드백 패턴](https://www.krds.go.kr/html/site/global/global_05.html) | 오류가 난 필드까지 안내가 닿는지, 입력을 이어갈 수 있는지 함께 본다. |
| [Digital Insight의 공공 UX 라이팅 글](https://ditoday.com/public-ux-writing/) | 복잡한 이용 절차가 원인이면 문구 제안과 함께 화면 문제를 알린다. |
| [국립국어원 단위 표기](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?mn_id=97&qna_seq=335208), [피동 구성](https://www.korean.go.kr/nkview/news_pdf/1302.pdf#page=5), [피동이 겹치는 표현](https://www.korean.go.kr/front/onlineQna/onlineQnaView.do?qna_seq=332768) | 허용되는 단위 표기와 일반 피동을 문체 선택과 구별한다. |
| [Agent Skills 명세](https://agentskills.io/specification), [skills CLI](https://github.com/vercel-labs/skills) | 공통 형식의 스킬 파일과 상대 경로로 연결한 참고 문서를 쓴다. |

도구 보고서는 [Cal.com](https://github.com/calcom/cal.com), [Excalidraw](https://github.com/excalidraw/excalidraw), [Gitea](https://github.com/go-gitea/gitea), [Immich](https://github.com/immich-app/immich), [Jellyfin](https://github.com/jellyfin/jellyfin), [LibreChat](https://github.com/danny-avila/LibreChat), [Mastodon](https://github.com/mastodon/mastodon), [Open WebUI](https://github.com/open-webui/open-webui), [Uptime Kuma](https://github.com/louislam/uptime-kuma)의 공개 번역 파일을 비교했습니다. 이 자료는 규칙이 실제 표현을 과하게 잡을 수 있음을 확인하는 데 쓰였습니다.

## English

`ssok` is an Agent Skill for reviewing Korean UI copy. It reads the UI and code before proposing edits, preserves facts and formatting tokens, and lets users approve changes before they are applied. Its optional checker runs locally with Node.js and no dependencies.

---

## 라이선스

[MIT License](LICENSE). README 히어로 이미지에 사용한 Pretendard 글꼴은 [SIL Open Font License 1.1](assets/fonts/OFL-Pretendard.txt)을 따릅니다.
