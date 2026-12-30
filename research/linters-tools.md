# Korean UX Linters, Josa Libraries & Spellcheck Tools: Essence Report for `ssok`

- Date: 2026-12-30. Every repo below was cloned and its source read; the tools were also run.
- Evidence labels: **[src]** read in source or docs, **[run]** I executed it, **[opinion]** my design judgment.
- **Test corpus [run]:** 22,735 Korean strings from the public locale files of 9 open-source apps (Cal.com, Excalidraw, Gitea, Immich, Jellyfin, LibreChat, Mastodon, Open WebUI, Uptime Kuma). Used only for measurement. Their strings are not material for the skill, since some of these projects are AGPL.
- All example sentences here are my own unless marked "source example".

## 0. Bottom line

1. **Ship a tiny checker, but let the agent do the judging.** Regex is reliable for josa, placeholder loss and a short misspelling list. It is unreliable for tone, "missing next action" and label length.
2. **The most valuable check is not a language rule.** It is a before/after invariant check: placeholders, tags, URLs and numbers must survive the rewrite. None of the five sources has one.
3. **Do not copy the existing linters' rules as they are.** `korean-ux-lint`'s spacing rule was right on 7 of 58 real hits and suggests damage such as `필수입니다 → 필 수입니다`. Its tone rule treats `~세요` as 해요체, and that accounts for 79% of its tone findings.
4. **`{name}은(는)` is the fallback, not the goal.** Order: rewrite so no josa follows the variable → runtime josa helper → `은(는)`.
5. **Keep external spellcheckers opt-in.** hanspell scrapes Daum/Naver, reports success when the network fails, and damaged `%s` and a URL in my test. Bareun is a proper API with an official MCP, but needs a key and sends copy to a third party.

## 1. License & attribution

| Source | Commit / version inspected | License | Copyright | Use in `ssok` (MIT) |
|---|---|---|---|---|
| [korean-ux-lint](https://github.com/sihosi95-glitch/korean-ux-lint) | `8dbf866`, v0.1.0 | MIT | 2026 Siho Lee | Ideas reusable. Credit if code is copied |
| [es-hangul](https://github.com/toss/es-hangul) | `0ecc91e`, v2.4.0 | MIT | 2024 Viva Republica, Inc | Recommend as the user's runtime dependency; don't vendor |
| [josa-lint](https://github.com/smileowl50-jpg/josa-lint) | `62e0d99`, v0.1.0 | MIT | 2026 josa-lint contributors | Ideas reusable. Credit if code is copied |
| [hanspell](https://github.com/9beach/hanspell) | `d2eb3dd`, v1.0.1 | MIT (code only) | 2018 Hyeonrae Jo | README says Daum/Naver services fall under each provider's own terms |
| [Bareun](https://bareun.ai) engine, API, docs | cloud 3.5.0 | **Proprietary** | Baikal AI | Link only. Do not copy docs or rule text |
| [bareun-mcp](https://github.com/gih2yun/bareun-mcp) (manifests, docs) | `4fe2fc4` | MIT | 2026 Baikal AI | Connection config may be referenced |
| [bareunpy](https://github.com/bareun-nlp/bareunpy), [bareun-js](https://github.com/bareun-nlp/bareun-js) | `f04024f`, `570646c` | BSD-3-Clause | 2020–2023 Baikal AI, Korea Press Foundation | Not needed |

The checker code in section 14 is original, written for this report.

## 2. Source-by-source essence

### 2.1 korean-ux-lint: the only UX-specific linter here

Zero-dependency Node CLI, 7 rules, reads nested i18n JSON or one string per text line. Created this month, 0 stars. Its 16 tests pass. **[run]**

| Rule (default level) | What the code does | Verdict |
|---|---|---|
| `spelling` (error) | 15 fixed pairs (`되요`, `됬`, `몇일`, `웬지`, `역활`…) plus `X께` when X ends in ㄹ | Good core. Drop `바램` and `금새` (real words in other senses). `X께` also hits the honorific particle, so `서울께 → 서울게` |
| `spacing` (warn) | ㄹ-final syllable + `수`, `것같`, `X때문` | **Harmful as written.** See below |
| `double-passive` (warn) | `되어` + 지/져/졌/진/질 | Right idea, narrow: misses `보여집니다`, `잊혀진`. Bad splice: `완료되어진행 → 완료된행` |
| `error-next-action` (warn) | Has 실패/오류/할 수 없, lacks an action word | Best idea, too noisy for regex: 882 corpus hits |
| `punctuation-overuse` (warn) | 2+ of `!` or `?` | Fine; 0 corpus hits |
| `label-length` (warn) | Key contains button/btn/cta/label and text is over 12 chars or ends with a period | Key-name context is clever. 564 hits, because "label" keys often hold descriptions |
| `tone-consistency` (warn) | Classifies each string's ending; the minority register is flagged | Right scope (whole project), wrong classes. See below |

**Spacing failure [run].** 58 hits, 7 correct:

| Pattern | Hits | Why wrong |
|---|---|---|
| `클수록`, `높을수록` | 28 | `-ㄹ수록` is one ending and is never split |
| `필수`, `실수` | 22 | Ordinary nouns |
| `철수가` | 1 | A person's name |
| `알수없음`, `할 수있는` etc. | 7 | Correct finding |

Fix: require `있` or `없` right after `수`, and exclude 필수/실수/별수. On the same corpus that gave 9 hits, all correct.

**Tone failure [run].** Any string ending in `요` counts as 해요체. In a 합쇼체 product, `저장했습니다.` next to `다시 확인해 주세요.` is normal. Of 1,289 tone findings, 1,022 (79%) were `~세요` strings and another 125 were `~할까요?`-type questions.

Other gaps:
- Only the last sentence of a string is classified, so mixing inside one string is missed.
- No placeholder, tag, josa or glossary handling. No JSX, YAML or Swift input. No ignore comment.
- `해요` counts as an "action" word, so many plain statements silently pass `error-next-action`.

### 2.2 es-hangul: the runtime answer for josa

Toss's Hangul library, 1,890 stars, maintained. API: `josa(word, '을/를')` returns word plus particle; `josa.pick(word, '을/를')` returns only the particle. 14 pairs, including `으로/로` with the ㄹ exception, `이에요/예요` and `으로부터/로부터`. **[src]**

**How it decides [src]:** last character's 받침. Anything that is not a complete Hangul syllable counts as "no 받침". One exception: an all-caps word is judged by the Korean name of its last letter (`URL` → 엘 → `URL을`).

| Input **[run]** | Output | Correct? |
|---|---|---|
| `josa('칫솔','이/가')`, `josa('지름길','으로/로')` | 칫솔이, 지름길로 | Yes |
| `josa('URL','을/를')` | URL을 | Yes |
| `josa.pick('URL','을/를')` | 를 | **No**, differs from `josa()` (open PR #413) |
| `josa('3','이/가')`, `josa('10','은/는')` | 3가, 10는 | **No**, 3이 / 10은 (open PR #396) |
| `josa('iPhone','을/를')`, `josa('Kim','이/가')` | iPhone를, Kim가 | **No** by usual reading (아이폰을, 킴이) |
| `josa('김철수(팀장)','이/가')` | …(팀장)가 | **No**, closing bracket hides 장 (open PR #419) |
| `josa("'문서'",'을/를')` | '문서'를 | Right by luck |
| `josa('','을/를')` | empty string | Handle empty values first |

**Rules for `ssok`:**
- Use it when the value is Hangul, such as a Korean name or category.
- For numbers, attach the josa to a unit: `{count}개를`, never `{count}를`.
- For quoted values, pick from the raw value: `'${name}'${josa.pick(name, '을/를')}`.
- For Latin text, file names or free input, rewrite the sentence instead.
- It must be called in code. A plain JSON string cannot call it unless the i18n layer has a formatter.
- Never add the dependency silently. Propose it.

**Number helpers [run]:**

| Function | Result | UI use |
|---|---|---|
| `numberToHangulMixed(12345, {spacing:true})` | `1만 2,345` | Large amounts |
| `susa(n, true)` | 한, 두, 세, 스무 | Counters (`세 개`). Throws outside 1–100 |
| `seosusa(3)` / `days(3)` | 셋째 / 사흘 | Rare. Digits usually scan faster |
| `amountToHangul` | 일천오백 | Deprecated in source; contract-style amounts only |

### 2.3 josa-lint: the right problem, unsafe autofix

Detects a fixed particle right after a variable, plus particles that disagree with a literal number. JSON, YAML, ESLint plugin and GitHub Action. A week old, 0 stars. 11 tests pass. **[run]**

**Worth adopting [src]:**
- Longest particle first, so `이에요` beats `이`.
- A particle counts only if followed by space, punctuation or end of string.
- Skips safe forms: `은(는)`, `(으)로`, `{name|은는}`, `{name}님은`, `{count}개는`, `{name}도`.
- Skips ICU `plural`/`select`, where the particle follows the rendered branch.
- Number reading: last digit decides (2·4·5·9 no 받침; 1·7·8 ㄹ), and 십/백/천/만/억 have one.

**Missed placeholders [run]:** `{0}`, `%@`, `%lld`, `%(name)s`, and anything where a quote, bracket or tag sits between variable and particle (`'{name}'을`, `<b>{name}</b>은`). It found 122 cases in the corpus; the section 14 rule found 250.

**Wrong output [run]:**

| Case | Result | Problem |
|---|---|---|
| `{t}이에요` → `{t}(이)예요` | reads 책이예요 | Misspelled after 받침; should be 책이에요 |
| `{t}이었다` → `{t}(이)었다` | reads 영희었다 | Should be 였다 |
| `P3를`, `o3와` | suggests 3을, 3과 | Product names are often read in English |
| `--fix` on YAML | Also rewrote a **key**, a **comment**, and lines it had not reported | Breaks lookups |
| `--fix` on JSON | Reformatted the file; 4-space → 2-space, `1.0` → `1`, `\u00a0` → raw character | Diff noise |
| ESLint suggestion | Emits a raw newline and unescaped quotes | Broken JavaScript |

Its README example also contradicts itself: it says 철수 and 영희 need different particles, but neither has a 받침.

### 2.4 hanspell: good corrections, wrong shape for an agent

CLI and library, 190 stars. No local engine: it posts text to Daum's grammar page and Naver's search-page speller. **[src]**

**How it works [src]:** a hard-coded Chrome user agent; for Naver, a `passportKey` scraped from a search results page; HTML/JSONP parsing; chunks of 1,000 chars (Daum) or 80 words (Naver), 400 ms apart. Issue #21 (2025) shows a Busan University backend failing; the current code no longer has one.

**It works today [run].** Both services fixed `되요`, `확인할수` and `변경되어졌습니다`, in about 2 s and 4 s. Neither flagged `성공적으로 완료되었습니다`: spelling only, not style.

| Risk **[run]** | Evidence |
|---|---|
| Silent failure | With a forced timeout, **exit code 0** and stdout identical to the input. Only stderr shows the error |
| Placeholder damage | Daum: `%s님` → `% s님`. Naver: `%s님` → `%s 님` |
| Non-copy damage | Fixed "되요" **inside a URL**. It sees raw text, not JSON values |
| Side effects | Appends every correction to `~/.hanspell-history` |
| Privacy | Unreleased copy goes to two companies |
| Terms | No public Naver speller API exists, according to Bareun's comparison page (a competitor). I did not review Daum/Naver terms |

**Verdict:** never a default step. If a user asks, send extracted values only, mask placeholders, check stderr, and show results as suggestions.

### 2.5 Bareun: the only official API and MCP here

Commercial Korean NLP by Baikal AI: morphology, spelling and spacing. gRPC, REST and a hosted MCP. **[src]**

- **MCP:** `https://api.bareun.ai/mcp`, Streamable HTTP, `api-key` header, Bearer token or OAuth. Tool listing works without a key; tool calls return "API key required". **[run]**
- **It is official:** Bareun's own `/.well-known/mcp.json` points to the `gih2yun/bareun-mcp` repo. **[run]**
- **Tools (6 live) [run]:** `correct_grammar`, `analyze_syntax`, `analyze_syntax_raw`, `tokenize`, `search_dict`, `list_pos_tags`. All marked read-only.
- **REST:** `POST https://api.bareun.ai/bareun.RevisionService/CorrectError`.

**Why it suits review [src]:** each fix returns original, replacement, category (`SPACING`, `TYPO`, `STANDARD`, `CONFUSABLE_WORDS`…), explanation and rule article. Uncertain ones come back as `CONFIRM`, with the text unchanged.

| Setting for UI copy **[opinion]** | Why |
|---|---|
| `treat_as_title: true` for buttons, labels, titles | They have no sentence ending |
| `disable_caret_spacing: true` | Stops splitting compound product terms |
| `disable_vx_spacing: true` | Keeps the allowed `해주세요` spacing if the product uses it |
| `enable_sentence_check: true` for long text | Agreement and translated passives (`~에 의해`) |
| `enable_contested_fix: true` as suggestions | `되세요`, `에 있어서`, plural `-들` |
| `enable_limited_punctuation`: leave off | It replaces quotes and dashes with special characters |
| `custom_dict_names` | Product names and glossary |

**Cost and limits [src, 2026-12-30]:**

| Plan | Price / month | 어절 / month | Note |
|---|---|---|---|
| API Free | ₩0 | 20,000 | Card registration needed for an API key |
| API Lite | ₩20,000 | 500,000 | |
| API Standard | ₩100,000 | 3,000,000 | |
| Editing Free | ₩0 | 20,000 | **No MCP** |
| Editing Basic | ₩4,900 | 100,000 | MCP included |

Some Bareun pages still say 50,000 free; existing users keep that only for a transition period. The usage-API doc's *sample response* shows 5,000 chars per request and 1 request/s for Free; I could not confirm those as real limits.

**Data handling [src]:** the terms say correction text is not kept in principle, but may be kept in error logs (up to 30 days). The privacy page says parts of the text go overseas to external AI services, masked, and that this cannot be declined. Tell users before enabling it.

**Not tested:** correction quality and placeholder safety, because I had no key. The 31 docs pages I read do not mention placeholder protection, so mask placeholders. Bareun's 96.3% accuracy figure is self-measured on its own test set, and it says so.

## 3. Concrete rules & heuristics worth adapting

| # | Rule | Test | Origin |
|---|---|---|---|
| 1 | No fixed josa right after a variable | Regex, through quotes and tags | josa-lint, extended |
| 2 | Josa after digits follows the spoken number | 3이, 2가, 10은, 1로, 3으로 | josa-lint |
| 3 | A counter solves the josa problem | `{count}개를` | josa-lint |
| 4 | `ㄹ` 받침 takes `로`, not `으로` | 메일로, 서울로 | es-hangul |
| 5 | `이에요` after 받침, `예요` without | 책이에요, 사과예요 | es-hangul |
| 6 | Judge register across the project, not per string | Majority or configured value | korean-ux-lint |
| 7 | Error text needs a next step the user can take | Agent judges, regex hints | korean-ux-lint |
| 8 | Labels: short, no final period | Needs the component type | korean-ux-lint |
| 9 | Unsure → ask, don't change | Separate "confirm" class | Bareun |
| 10 | Every fix carries a category and a reason | Report column | Bareun |

## 4. Before/After examples (original, for the skill)

| Before | After | Pattern |
|---|---|---|
| `'{fileName}'을 삭제하시겠습니까?` | `'{fileName}' 파일을 삭제할까요?` | Add a noun and the josa becomes static |
| `{name}이 초대를 수락했습니다.` | `{name}님이 초대를 수락했어요.` | `님` fixes josa and politeness (people only) |
| `{count}가 선택되었습니다.` | `{count}개 선택했어요` | Counter |
| `{plan}으로 변경되었습니다.` | `요금제를 {plan}(으)로 바꿨어요.` | Fallback when no noun fits |
| `설정이 변경되어졌습니다.` | `설정을 바꿨어요.` | Double passive → active |
| `파일이 성공적으로 업로드되었습니다.` | `파일을 올렸어요.` | Drop 성공적으로 |
| `결제에 실패했습니다.` | `결제하지 못했어요. 카드 정보를 확인해 주세요.` | Next step, **only if the code confirms that cause** |

The 해요체 results assume a 해요체 product. In a 합쇼체 product, keep `~습니다`.

## 5. Workflow design

| Tool | Scans | Presents | Approval | Lesson |
|---|---|---|---|---|
| korean-ux-lint | JSON values, text lines | Key, text, reason, fix; `--format json` | Never writes | Read-only plus JSON is right |
| josa-lint | JSON, YAML, JS strings | Key, reason, suggestion | `--fix` writes all at once | Never regenerate files |
| hanspell | stdin | Fixed text on stdout, reasons on stderr | None | Failure must be visible |
| Bareun | Any text via API/MCP | Blocks with category and reason | Caller decides | Separate fixes from confirmations |

**Recommended loop [opinion]:**
1. Collect strings with file, line, key and component. Run the checker with JSON output.
2. Read the surrounding code: what triggers it, what the button does, what the variable holds.
3. Show a table: location, before, after, reason, confidence.
4. Apply only approved rows, editing each string in place. Never parse and re-serialize a whole file.
5. Run the invariant check on every changed string. Revert any row that fails.

## 6. Guardrails

None of the four open-source tools checks that a rewrite preserved its variables. That gap is worth filling.

**Why it matters [run]:** I compared placeholders in 1,580 Korean/English string pairs. 16 differed. Some were harmless rewording, but at least three were real format bugs: Go verbs such as `%[1]s` that had lost the `s`.

| Must stay identical | Note |
|---|---|
| Placeholders: `{x}`, `{{x}}`, `${x}`, `%s`, `%1$s`, `%[1]s`, `%@`, `%lld`, `%(x)s` | Order may change for named and indexed ones. **Not for bare `%s`** |
| ICU `{count, plural, …}` | Edit branch text only. Keep selectors and `#` |
| Tags `<b>`, `<0>`, `<link>` | Same tags, properly nested |
| URLs, emails, code, i18n keys | Never touched by copy edits |
| Numbers and units | `30일` → `한 달` is a change of meaning |
| Escapes `\n`, `&nbsp;` | Preserve |
| Legal, consent, refund, medical, financial notices | Report only; needs explicit approval |

## 7. Tone & register

- **Four classes, not two:** `합쇼` (~습니다), `십시오`, `세요`, `해요`. Questions are tracked separately.
- **`세요` is neutral.** It fits both 해요체 and 합쇼체 products. In the corpus, 455 strings paired a 합쇼체 sentence with `~세요` in one string.
- **`~습니다. … 할까요?` is common**, 14 strings. Mention it only if the project's guide forbids it.
- **Plain mixing is the real error:** `저장했습니다. 이제 볼 수 있어요.` The corpus had 0 within a single string, so look across strings on the same screen.
- **These corpus apps lean 합쇼체:** all 9 have more 합쇼 endings than 해요, and Uptime Kuma is truly mixed (84 vs 56). They are translated open-source apps, not typical Korean consumer products. Detect the project's register first; don't force 해요체.
- **No tool here adapts to B2C, B2B or dev tools.** `ssok` should take it from project config, then the majority, then ask.
- **Exempt from register checks:** noun-form labels (`저장`, `완료`), legal text, quoted user content.
- Fix subject honorifics on things (`주문하신 상품이 나오셨습니다` → `나왔습니다`). Bareun does this by default, using context, so leave it to the agent.

## 8. Glossary & terminology

- korean-ux-lint, josa-lint and es-hangul have no glossary. hanspell has only a global `~/.hanspell-ignore` glob list.
- Bareun has the best model: named custom dictionaries, split by proper noun, compound noun, verb and adjective, with priority order.
- **For `ssok` [opinion]:** one small project file with `use`, `avoid` and `keep` lists, plus register. The checker can flag `avoid` terms exactly. Never "correct" anything in `keep`.
- Consistency beats purism: don't swap a familiar loanword (`로그인`) for a rare native word.

## 9. AI-tell & 번역투 detection

Only double passive is covered by the open-source tools. Bareun covers `~에 의해`, `에 있어서` and plural `-들` as opt-in suggestions. Corpus counts **[run]**; verdicts are my reading of sampled hits:

| Pattern | Hits | Verdict |
|---|---|---|
| `성공적으로` | 191 | **Safe to flag.** Almost always removable in success messages |
| `당신` | 102 | **Flag, agent decides.** Usually drop it. `귀하` needs the same look |
| `~에 의해` | 52 | Flag when an agent does the action; fine for cause or legal basis |
| `~에 대한/대해` | 312 | **Don't flag.** Mostly legitimate |
| `~을/를 통해` | 48 | **Don't flag.** Often the clearest wording |
| `~을 가지고 있` | 8 | Agent hint; usually `있어요` |
| `하실 수 있습니다` | 8 | Agent hint; `할 수 있어요` |
| `원활하게`, `효과적으로`, `손쉽게` | 6 | Agent hint; marketing filler |
| `것이 가능합니다`, `~이 가능합니다` | 5 | Agent hint; `할 수 있어요` |
| `보여집니다`, `보여지지` | 4 | **Safe to flag** |
| `~하시기 바랍니다`, `~주시길 바랍니다` | 3 | Agent hint; `~해 주세요` |
| `~의 삭제를` | 2 | Agent hint; low volume |

`되어지다`, `되요`, `몇일`, `할께요`, `!!` had **0 hits**. They are cheap and safe to keep, but rarely what is wrong with modern copy. The visible problems are 번역투, josa and missing guidance.

## 10. Josa & formatting

**Decision order for a variable followed by a josa:**
1. **Rewrite** so nothing depends on the value: `{name}님이`, `{count}개를`, `'{file}' 파일을`, or a layout like `받는 사람: {name}`.
2. **Runtime helper** when the value is Hangul and the code can call one.
3. **Written both ways:** `은(는)`, `이(가)`, `을(를)`, `과(와)`, `(으)로`.
4. For `이에요/예요`, never write both ways. Rewrite.

**Broken spellings to flag:** `(은)는`, `(을)를`, `를(을)`, `가(이)`. Slash forms such as `이/가` in live copy are unfinished templates.

**Static josa typos can be found safely:** `를` after a 받침 (`파일를`) and `으로` after a vowel or ㄹ (`메일으로`). Do **not** try the reverse for 은/는/이/가/을: `가을`, `먹는`, `효과` all break it.

**Numbers:** keep digits. Dates, currency and time formats are not covered by any of these tools, so take those rules from the style-guide sources.

## 11. UI component patterns

Only korean-ux-lint knows about components, and only through key names.

| Component | What this cluster supports | Leave to the agent |
|---|---|---|
| Button / CTA | No final period; length hint | Does the label name the real action? |
| Error | Hint: failure word, no action word | Cause and next step from the code |
| Toast | `성공적으로`, double passive | Is a toast needed at all? |
| Dialog | Josa after the item name | Do button labels match the question? |
| Placeholder / label | `treat_as_title` if Bareun is used | Example vs instruction |
| Empty, loading, tooltip, permission | Nothing | Other sources |

About 594 of 882 `error-next-action` hits were full sentences, but the group also includes irreversible-action warnings and counts such as `{{count}}개 실패`. A regex cannot separate them.

## 12. Weaknesses & gaps

| Source | Main weaknesses |
|---|---|
| korean-ux-lint | Harmful spacing suggestions; `세요` misread; no placeholder safety; key-name guessing |
| es-hangul | Digits, mixed-case Latin and closing brackets wrong; `pick` differs from `josa` |
| josa-lint | Misses quoted, tagged and positional variables; unsafe `--fix`; wrong `(이)예요` |
| hanspell | Unofficial scraping; failure looks like success; damages placeholders |
| Bareun | Paid beyond a small quota; key and card; third-party and overseas processing; no component awareness |
| **All** | No before/after invariant check, no meaning check, no B2C/B2B tone, no JSX/Swift context |

## 13. Top takeaways for `ssok`

1. Put the **invariant check** in the core workflow. It is the strongest safety feature available.
2. Ship **one zero-dependency Node script**: read-only, JSON output, no `--fix`.
3. Two severities: `E` for near-certain, `W` for "agent must look". Never fail CI on `W` by default.
4. Teach the **josa decision order** (section 10), not just "write `은(는)`".
5. Detect the project's register, treat `세요` as neutral, and never convert a product's tone unasked.
6. Keep tone, next-action, length and 번역투 as **agent judgment**, with short examples in the skill.
7. Support suppression: a `keep` list and a per-key ignore.
8. Spellcheckers are **optional**: Bareun MCP if already connected, after disclosure. Don't recommend hanspell.
9. Test each rule with strings that must pass, not only ones that must fail: `필수`, `클수록`, `가을`, `함께`, `{count}개를`.
10. The skill must work with no script at all. The checker is a second pair of eyes.

## 14. Candidate Deterministic Rules for an Optional Lightweight Checker Script

### 14.1 Tier 1: ship

| ID | Level | Catches | Corpus hits | Precision (my reading) |
|---|---|---|---|---|
| `invariants` | E | Placeholder, ICU, tag, URL, number or escape changed by an edit | n/a (before/after only) | Exact, but an intended change needs an override |
| `josa-broken` | E | `(은)는`, `를(을)` | 1 | 1/1 |
| `josa-static` | E | `파일를`, `메일으로` | 2 | 2/2 |
| `spacing-su` | E | `할수 있`, `할 수있`, `알수없음` | 9 | 9/9 |
| `spelling` | E | `되요`, `됬`, `몇일`, `역활`… | 0 | Fixtures only |
| `spelling-lge` | E | `할께요`, `드릴께요` | 0 | Fixtures only |
| `josa-fixed` | W | `{name}은`, `'{x}'을`, `<b>{x}</b>이` | 250 | Sampled hits all had the pattern. Some are fine at runtime if the value is fixed |
| `josa-slash` | W | `이/가` left in copy | 7 | 7/7 |
| `double-passive` | W | `되어졌`, `보여집`, `잊혀진` | 4 | 4/4 |
| `redundant-success` | W | `성공적으로` | 191 | Style call; sampled hits were removable |

Speed: about 0.1 s for all 22,735 strings.

### 14.2 Tier 2: only as project-level or context-aware hints

| Check | Condition that makes it useful |
|---|---|
| Register mixing | Compare declarative `합쇼` with declarative `해요` across a project or screen. Ignore `세요`, questions and noun forms |
| `당신`, `귀하`, `에 의해`, `하시기 바랍니다`, `이 가능합니다` | Pass to the agent as notes. Never auto-replace |
| Glossary `avoid` terms | Only with a project glossary |
| Button ends with a period | Only when the component is known to be a button |
| Josa after a literal number | Skip digits joined to letters, versions and times (`P3`, `o3`, `2.0`, `12:30`) |
| Source/target placeholder parity | Only when both locale files exist. Skip ICU strings |

### 14.3 Rejected: too noisy

- `X수` without `있/없` after it (breaks 필수, 클수록)
- `X때문`, `바램`, `금새` without context
- `~에 대한`, `~을 통해`
- Error-without-next-action as a failing rule
- A fixed 12-character label limit
- Generic wrong 은/는/이/가/을 after static nouns

### 14.4 Reference implementation (original, tested)

Passes 41 lint fixtures (19 must-flag, 22 must-pass), 7 invariant fixtures and 12 register fixtures. **[run]**

```js
export const jong=c=>{const n=(c??'').charCodeAt(0)-0xac00;return n<0||n>11171?-1:n%28};
export const PH=String.raw`(?:\{\{[^{}]+\}\}|\$\{[^{}]+\}|\{[A-Za-z0-9_$][\w$.\-]*\}|%\([\w.]+\)[sd]|%(?:\d+\$|\[\d+\])?l{0,2}[@sdiu])`;
const CLOSE=String.raw`(?:<\/[A-Za-z][^<>]*>|["'”’」』)\]*])*`;
const END=String.raw`(?=$|[\s.,!?:;…])`;
const rx=s=>new RegExp(s,'gu');
export const RULES=[
 ['E','josa-broken',/\((?:은|을|를|이|가|는|과|와)\)(?:은|는|을|를|가|과|와)(?=$|[\s.,!?])|는\(은\)|를\(을\)|가\(이\)|와\(과\)|로\(으로\)/gu],
 ['E','josa-static',/([가-힣])(?:를|으로)(?=$|[\s.,!?])/gu,m=>m[0].endsWith('를')?jong(m[1])>0:[0,8].includes(jong(m[1]))],
 ['W','josa-fixed',rx(`${PH}${CLOSE}(?:으로부터|이에요|예요|이라는|이나|이랑|으로|로|은|는|이|가|을|를|(?:과|와)의?)${END}`)],
 ['W','josa-slash',/(?:은\/는|이\/가|을\/를|와\/과|과\/와|으로\/로)(?=$|[\s.,!?])/gu],
 ['E','spelling',/되요(?![가-힣])|됬|되서(?![가-힣])|몇일|어떻해|웬지|왠만|오랫만|역활|않되|읍니다/gu],
 ['E','spelling-lge',/([가-힣])께요(?![가-힣])/gu,m=>jong(m[1])===8],
 ['E','spacing-su',/([가-힣])(?:수\s?|\s수)(?=있|없)/gu,m=>jong(m[1])===8&&!/[필실별]수/.test(m[0])],
 ['W','double-passive',/되어(?:지(?!\s)|졌|진|질|집)|보여(?:지|져|졌|진|집)|잊혀(?:지|져|졌|진|집)|쓰여(?:지|져|졌|진|집)|나뉘어(?:지|져|졌|진|집)/gu],
 ['W','redundant-success',/성공적으로/gu],
];
export const lint=t=>RULES.flatMap(([lv,id,r,f])=>[...t.matchAll(r)].filter(m=>!f||f(m)).map(m=>({lv,id,hit:m[0],index:m.index})));
const bag=(t,r)=>(t.match(r)??[]).map(s=>s.replace(/\s/g,'')).sort().join('\u0001');
const INV={placeholder:rx(PH),icu:/\{\s*\w+\s*,\s*(?:plural|select|selectordinal|number|date|time)\b|#(?=[^\w#])/gu,tag:/<\/?[A-Za-z0-9][^<>]*>/gu,url:/https?:\/\/[^\s"'<>)]+/gu,number:/\d+(?:[.,:]\d+)*/gu,escape:/\\[nrt"\\]|&[a-z]+;/gu};
export const invariants=(before,after)=>Object.entries(INV).filter(([,r])=>bag(before,r)!==bag(after,r)).map(([k])=>k);
export const register=s=>{const x=s.trim().replace(/[\s.!?…~)"'”’]+$/u,'');
 if(/(?:습니다|습니까)$/.test(x)||(/(?:니다|니까)$/.test(x)&&jong(x.at(-3))===17))return '합쇼';if(/십시오$/.test(x))return '십시오';if(/(?:세요|셔요)$/.test(x))return '세요';if(/(?:[해돼어아여에예네군게나가지려와워줘춰겨져까]요|죠)$/.test(x))return /\?/.test(s)?'해요?':'해요';return null};
```

**Known limits:**
- `josa-fixed` cannot know the value. `{date}로` may always be correct.
- Placeholders with inner options, such as `{{amount, currency}}`, are matched. ICU blocks are skipped on purpose.
- `invariants` compares unordered sets, so it will **not** notice two bare `%s` being swapped. Order must be checked separately.
- `number` flags `3` → `세`. That is intended: the agent must justify it.
- It checks strings, not files. Extracting strings from JSX, Swift or XML stays with the agent.

### 14.5 Suggested interface [opinion]

- `check.mjs <file.json>` or `--stdin` with one JSON object per line: `{file, line, key, before, after?}`
- With `after`, it also runs the invariant check.
- Output: `[{file, line, key, level, id, hit, index}]`
- Exit `0` clean or `W` only, `1` any `E`, `2` could not run. Failure must never look like success (the hanspell lesson).

## 15. Sources

- korean-ux-lint: [repo](https://github.com/sihosi95-glitch/korean-ux-lint), `src/rules.js`, `src/index.js`, `src/loaders.js`, tests
- es-hangul: [repo](https://github.com/toss/es-hangul), `src/core/josa`, `src/core/hasBatchim`, `src/number`, [josa docs](https://es-hangul.slash.page/docs/api/core/josa), PRs [#396](https://github.com/toss/es-hangul/pull/396), [#413](https://github.com/toss/es-hangul/pull/413), [#419](https://github.com/toss/es-hangul/pull/419)
- josa-lint: [repo](https://github.com/smileowl50-jpg/josa-lint), `src/index.js`, `src/yaml.js`, `src/eslint.js`, `bin/josa-lint.js`
- hanspell: [repo](https://github.com/9beach/hanspell), `lib/`, issue [#21](https://github.com/9beach/hanspell/issues/21)
- Bareun: [llms.txt](https://bareun.ai/llms.txt), [MCP](https://bareun.ai/docs/howtouse/mcp/), [correction API](https://bareun.ai/docs/howtouse/api-correct/), [options](https://bareun.ai/docs/inside/revision/correct-error-options/), [API comparison](https://bareun.ai/docs/compare/spellcheck-apis/), [pricing](https://bareun.ai/pricing), [terms](https://bareun.ai/terms), [privacy](https://bareun.ai/privacy), [MCP manifest](https://api.bareun.ai/.well-known/mcp.json)
