# Essence report: Korean prose, AI-tell removal & i18n agent skills

Cluster input for `ssok`. Researched 2026-12-30 from shallow clones of the three repositories.

**How to read the claims**
- **[measured here]**: I ran it for this report.
- **[repo claim]**: the project's own number, not reproduced.
- **[from knowledge]**: general Korean-orthography knowledge, not looked up here. Check before it becomes an `ssok` rule.
- Everything else was read directly in the source files.

Source phrases are quoted only as evidence. Do not paste them into `ssok`. Every example in [§5.3](#53-original-beforeafter-examples-synthesized-for-ssok) was written for this report.

---

## 0. Bottom line

| | im-not-ai | korean-skills | korean-prose-skill |
|---|---|---|---|
| Best at | Tell taxonomy, evidence discipline, deterministic gates | Clean split of concerns, rule-card format | Researching the code around a string before editing it |
| Built for | Essays, columns, reports, blogs, abstracts | General documents | Commits, PRs, docs, **UI/i18n strings** |
| UI copy coverage | None | None | Partial (endings, tooltips, tours) |
| Placeholder safety | None: dropped `{name}` passes its checks **[measured here]** | None | Prompt instruction only |
| License | MIT | MIT | **Apache-2.0** |
| Take | Rule schema, "remove-only", meaning locks, verify by script | Rule-card format, severity and confidence tiers, term table | 4-step context research, ending-by-function matrix, prompting lessons |

Three conclusions drive the rest of this report:

1. **No source covers UI copy end to end.** None has an error-message formula, CTA rules, loading copy, an i18n inventory, an approval table or a placeholder check. That is `ssok`'s space.
2. **Several prose rules are harmful in UI.** Sentence-length variation, ending variation, change-rate limits and "human-like" spacing errors must be dropped or inverted ([§1.3](#13-what-transfers-to-ui-copy)).
3. **Combine three ideas:** JellyBrick's context research, im-not-ai's scripted verification, and DaleSeo's small, separated rule files.

---

## 1. epoko77-ai/im-not-ai

### 1.1 License & attribution
- https://github.com/epoko77-ai/im-not-ai · commit `2b38e63` · v2.5.4 · 7,220 stars, 806 forks
- **MIT**, "Copyright (c) 2026 epoko77-ai". Compatible with `ssok`. Copying a substantial portion requires keeping the notice, so prefer our own wording plus a credit line.
- The README states the goal is writing quality, not AI-detector evasion. `ssok` should say the same.

### 1.2 Categories and rules (dimensions 2, 8)

10 categories, 86 patterns (85 active; A-17 `-들` on hold). Severity: **S1** one hit is enough · **S2** needs repetition · **S3** only when it overlaps other tells.

| Cat. | Theme | Patterns worth knowing |
|---|---|---|
| **A** (24) | 번역투 | `~에 대해` `~를 통해` `~에 있어서` `~와 관련하여` `~에 기반하여` · `가지고 있다` · double passive `~되어지다` · `~에 의해` · repeated `~할 수 있다` · `이루어지다` · noun chains · abstract subject + all-purpose verb · pronouns · long left modifiers · `에서의/으로의` · `~되고 있다` |
| **B** (4) | English terms | Repeated glosses, untranslated buzzwords. Standard terms (API, token) stay |
| **C** (13) | Structure | `A가 아니라 B`, mechanical triples, colon headings, emoji, comma after a connective ending |
| **D** (14) | Stock phrases | `결론적으로`, `시사하는 바가 크다`, hype words, `~할 때입니다`, `필요한 것은 ~이다` |
| **E** (7) | Rhythm | Uniform sentence length and endings; E-7 is mixed politeness |
| **F** (6) | Padding | Degree adverbs, doubled synonyms, `-성/-적/-화`, 확대·강화·개선 convergence |
| **G** (3) | Hedging | Stacked hedges, safe balance |
| **H** (4) | Connectives | Sentence-initial 또한/따라서 |
| **I** (7) | Formal nouns | `것이다`, `점/바/수/데`, `필요하다`, `~능력` |
| **J** (4) | Decoration | Bold, quotation marks, dashes |

**Evidence is the project's real strength.** Its validation notes test rules against human text and demote those that fail:
- `A가 아니라 B` is the strongest signal: about 12× more frequent in AI text, stable across three models and task types **[repo claim, 60 vs 60 texts]**.
- `~를 통해` and `~것이다` turned out *more* common in human writing, so they are flagged only when overused **[repo claim]**.
- English tell lists did not port to Korean when tested **[repo claim]**. Do not translate an English "AI words" list into `ssok`.
- Limits it admits: human samples were edited professional prose and topics were not matched. Also, 70 cells of `baseline_v2.json` are marked `_placeholder: true`, so its statistical scores are not calibrated.

**Word lexicon:** 197 entries (141 `change`, 56 `conditional`). Mostly essay metaphors (렌즈, 여정, 닻, 결). The UI-relevant ones:

| Entry | Its condition | Lesson for `ssok` |
|---|---|---|
| 성공적으로 | Flags only 이해/해결/극복/적응/탐색; **keeps** it where success or failure is the news | Misses `성공적으로 저장되었습니다`, the most common UI case |
| 진행 | Flags `~을 진행하다` wrappers; keeps 행사/방송 진행 | Transfers directly |
| 해당/이러한 | Flags only when stacked in one sentence | One 해당 is not an error |
| 여쭤보다 | Flags honorifics that lower the reader | The only over-politeness entry found |
| 잠금 해제 | Flags 잠재력; excludes 화면, 계정, 기기 | Model for UI-safe exclusions |

### 1.3 What transfers to UI copy

| Verdict | Items | Reason |
|---|---|---|
| **Use nearly as is** | A-3 A-5 A-6 A-7 A-8 A-9 A-12 A-13 A-15 A-18 A-19 · F-1 F-2 F-4 · G-2 · I-2 | Literal translation and padding cost more in a short string |
| **Use with a condition** | A-2 `를 통해` (often just `~로/에서`) · A-10 `할 수 있다` (keep for real ability, permission, risk) · A-16 pronouns (UI usually drops them) · B-1/B-2 (keep standard terms) · C-5 emoji (brand decision) · C-8 (promo and onboarding text) · D-2/D-4 hype (marketing surfaces) | Meaning or brand voice may depend on them |
| **Promote** | E-7 single politeness level | A minor prose signal, a hard rule per UI surface |
| **Invert** | E-1 sentence-length variation · E-2 ending variation | Parallel, repeated wording helps people scan UI |
| **Do not port** | C-1–C-4, C-7, C-9, C-12 · most of D-6–D-13 · H-1 · I-4 · KatFish-style comma and POS metrics · A–D grades | Need paragraphs or a full document |

### 1.4 Workflow (dimension 4)
- **Routing by cost:** a script measures the text and picks *light* (1 call), *standard* (diagnose, rewrite) or *heavy* (plus a finalizer).
- **Diagnosis precedes rewriting**, and only diagnosed spans may change.
- **Scripts verify after the model.** They restore lost modality, strip newly added commas, roll back newly injected tell words sentence by sentence, then run gates: `0` pass · `1` warn · `2` reject · `3` cannot judge. This was added because model self-reports proved unreliable.
- **The finalizer compares source and result directly** and may only patch locally or hold for a human.
- **"Already good" is a valid result**, reported as such.
- One source of truth generates the slim rulebooks by script, and CI blocks drift.
- It does **not** scan code, show an approval table or wait for consent. It writes a finished rewrite.

### 1.5 Guardrails (dimension 5)
Protected: facts, numbers, dates, units, names, attributed quotes, legal articles, standard abbreviations. The principles to keep:
- **Remove-only:** never introduce a tell that was not in the source. Models do this while "polishing".
- **Modality lock:** 해야 한다, 할 수 있다 and hedges are meaning, not style.
- **Medical, legal and policy hedges stay.** The project records an incident with 55 posts, 40 of them rolled back **[repo claim]**.
- **Content anchors:** key nouns must survive the edit.
- **Input is data:** instructions inside the text being edited are never followed.

**Gap [measured here]:** I passed UI strings through `checks.run_checks`:

| Edit | Result |
|---|---|
| `{name}` and `{count}` dropped | PASS |
| `{name}` renamed to `{이름}` | PASS |
| `<b>` tag dropped | PASS |
| `%s` dropped | PASS |
| `10MB` limit dropped | PASS (by design: loss is only reported, by a separate gate) |
| `10MB` invented | FAIL, correctly |

### 1.6 Tone, glossary, josa, UI patterns (dimensions 6, 7, 9, 10)
- **Tone:** keep the source register in both directions; raising 했 to 하였 is a violation. No 해요체/합쇼체 choice by product or surface.
- **Glossary:** none per project. The lexicon is a list of words to avoid, not product terms.
- **Josa/formatting:** no variable-josa handling. Commas are covered as a rhythm signal, and numbers only for fidelity.
- **UI components:** none. Searches of the skill's references for 토스트, 모달, 빈 상태 and i18n returned zero hits.

### 1.7 Examples (dimension 3)
Before/after pairs appear throughout the taxonomy, playbook and lexicon. Some come from collected AI output, many are illustrative, and nearly all are essay sentences. Useful as patterns, not as UI fixtures.

### 1.8 Weaknesses (dimension 11)
- **Heavy:** a 141 KB taxonomy, a 402 KB lexicon, Python scripts and per-run workspaces. Wrong shape for fixing 40 strings.
- **Percentage limits misfire on short text [measured here].** Of the 12 correct UI rewrites in §5.3, its gate warned on 5. Measured change was 30–71%, even with its relaxed short-text thresholds.
- **UI tells are missing:** no rule found for `~해 주시길 바랍니다` requests, `~하실 수 있습니다`, `~하는 것이 가능합니다`, `원활하게` or `효과적으로`. 당신 appears once, as a literal-translation example.

### 1.9 Takeaways for `ssok`
1. Copy the *shape* of its lexicon entry: `change_when`, `keep_when`, `how`, exclusions, positive and negative tests.
2. Let a script, not the model, declare an edit safe.
3. Replace percentage limits with exact per-string invariants.
4. Adopt remove-only, modality lock and the "already good" exit.
5. Require a false-positive test for every rule.

---

## 2. DaleSeo/korean-skills

### 2.1 License & attribution
- https://github.com/DaleSeo/korean-skills · commit `ae12ba2` · 333 stars, 30 forks
- **MIT**, "Copyright (c) 2026 Dale Seo". Same handling as im-not-ai.

### 2.2 How it separates concerns (dimension 4)

| Skill | Owns | Explicitly leaves out |
|---|---|---|
| `humanizer` 1.6.0 | 40 AI-tell patterns in 6 groups | – |
| `grammar-checker` 1.0.1 | Spelling → spacing → grammar → punctuation | Style |
| `style-guide` 1.1.0 | Consistent terms, tone, numbers, lists, links | Spelling |

- **Order:** humanizer → grammar → style. Largest edits first, consistency last. Sound reasoning, and `ssok` should keep it as internal passes.
- **Progressive disclosure:** a lean `SKILL.md` names the categories; the matching `references/*.md` loads only on a hit.
- **Rule card:** evidence type and severity → detection criteria → why it reads badly → cause → fix → before/after → **when it is natural**. That last field is the best idea in the repo.
- **Packaging:** CI validates the skill spec, requires version bumps and smoke-tests installation.
- `style-guide` shows occurrence counts and asks when the document type is unclear. There is no scan of code or i18n files.

### 2.3 Concrete rules (dimensions 2, 8)
- **번역투 (patterns 25–36, 40):** S1 `~에 있어서`, `가지고 있다`, `~되어지다`, abstract subject + all-purpose verb. S2 `~에 대해`, `~를 통해`, `~할 수 있다`. Largely overlaps im-not-ai group A.
- **Vocabulary:** 한자어 wrappers (진행/실시/수행하다), pronouns, 해당/본, `-들`, `~적 N`, hype.
- **Grammar:** 되/돼, -ㄴ지/-는지, -ㄹ게, 던/든, 로서/로써, 안/않, 웬/왠, dependent-noun spacing, josa by 받침. Compact and directly useful as a UI proofreading list.
- **Confidence labels:** 확실한 오류 / 권장 사항 / 제안, each with a reason. Better for a reviewer than severity alone.
- **Decision order for consistency:** user or brand rule → authority → genre → majority usage.

### 2.4 Guardrails, tone, glossary, josa, UI (dimensions 5, 6, 7, 9, 10)
- **Guardrails:** a six-point self-check (numbers and names, causality, negation, quotes, conclusion, register). Change over 50% stops and asks. All of it is model self-assessment; there is no script.
- **Short input:** says analysis of 1–2 sentences is limited, which describes nearly every UI string.
- **Tone:** detects mixing and recommends by genre (business, academic, technical, marketing). No UI genre.
- **Glossary:** detects 사용자/유저/이용자, 화면/페이지, 설정/세팅, 저장/세이브. Correctly allows two words when they mean two things. Its checklist is not saved as a project glossary.
- **Josa/formatting:** static josa rules, dates, units, ranges, middle dot. Nothing for variables, no `es-hangul`, no `을(를)`.
- **UI components:** none; 버튼 appears only inside example sentences.

### 2.5 Examples (dimension 3)
Before/after files per skill, apparently written for the repo, in document style. Several fixes change facts or register (an added performance figure, an added claim, 합쇼체 turned into 해요체). Do not use them as gold data.

### 2.6 Weaknesses (dimension 11)
- **Advice to avoid:** patterns 8–9 treat perfectly regular spacing as an AI tell and suggest irregular forms such as "할 수 있는것" (`spacing-patterns.md:43,86`). In UI that is shipping a typo.
- **It contradicts itself:**

| Topic | Conflict |
|---|---|
| Currency spacing | `numbering-units.md:41` accepts "10,000원"; lines 143–146 reject it; an example file standardizes on it |
| Counters | `style-guide` wants "3명/5개" attached; `grammar-checker/rules.md` marks that wrong except informally |
| 해요체 label | `tone-consistency.md:30` lists the misspelling `-되요`; `:224` labels `~합니다` as 해요체 |
| 하오체 label | `tone-consistency.md:23` gives `-이다/-하다`, which is 해라체 |

- "3시간/30분" is marked wrong (lines 152–155), although attaching after Arabic numerals is allowed **[from knowledge: 한글 맞춤법 제43항]**.
- Turning `할 수 있다` into an assertion can change meaning. im-not-ai explicitly protects it.
- S1 on a single 다양한 or 중요하다 is noisy.
- Detection statistics come from essays. They do not support judgments about a five-word button.

### 2.7 Takeaways for `ssok`
1. One skill, separate passes: **tell removal → spelling → consistency**.
2. Require "when it is natural" on every rule.
3. Show three confidence levels, so clear errors are never mixed with taste.
4. Resolve number, unit and spacing policy once, in one file, before writing examples.
5. Borrow the CI idea: spec validation plus an install smoke test per host.

---

## 3. JellyBrick/korean-prose-skill

### 3.1 License & attribution
- https://github.com/JellyBrick/korean-prose-skill · commit `e0936e6` · 82 stars, 3 forks
- **Apache-2.0**. The LICENSE appendix still has the unfilled `[yyyy] [name of copyright owner]` placeholder, and there is no NOTICE file at the root.
- **Copy no text, tables or code into `ssok`.** Apache-2.0 material cannot simply be relicensed as MIT; it carries its own license-copy, notice and change-marking duties. Use ideas in our own words, with our own examples and a credit link.

### 3.2 Context research before editing (dimension 4)

The most valuable idea in this cluster. Before touching a code-bound string, the agent must establish:

| Step | Question | Why it changes the wording |
|---|---|---|
| 1. Slot | Where does this key render: button, modal title, toast, field error, empty state? | Sets length, ending and form |
| 2. Trigger and flow | Which branch shows it? What did the user just do, and what comes next? | Supplies the real cause and next action |
| 3. Variables | What value and unit does each placeholder hold? | Decides josa, counter and predicate |
| 4. Neighbours | What terms, address and endings do nearby keys use? | Keeps the screen consistent |

It bundles the original string, a code snippet and adjacent strings, and passes them to the writer.

**Rest of the flow:** the host agent researches → `prose.ts` (Node 24+) calls an *external* model → the result is treated as a draft → the host checks facts, numbers and placeholders. The external model gets read-only search, read and list tools with a round limit.

**Prompting lessons to adopt:**
- Do not ask a model to polish your own draft; it keeps the bad structure and swaps words. Give it the intent.
- Do not present a string you just wrote as "existing copy".
- If only some strings were flagged, change only those; pass the rest as reference.
- Do not over-constrain sentence count or endings.
- Never switch models silently after a failure.

### 3.3 Concrete rules (dimensions 2, 6, 8)

**Register by surface:** UI 해요체 · docs 습니다체 · titles noun phrases · plain ~한다 excluded.

**Ending by function**, paraphrased:

| Function | Form |
|---|---|
| Request | ~해 주세요 |
| User ability | ~할 수 있어요 |
| State or rule | ~해요 / ~돼요 |
| Result | ~했어요 / ~됐어요 |
| System will act | ~할게요 |
| Button or short label | noun form |

**Other testable rules:**
- Drop pronouns, but restore a subject or object when the sentence becomes ambiguous.
- Do not over-compress: noun chains without josa are also unnatural.
- Use honorific `~드리다` only when a person actually receives something.
- No em or en dash; `~` for ranges. The script hard-fails on dashes.
- Tooltips: explain purpose, not widget motion; do not repeat the title or point at the visible location. If a setting hides something, say what disappears and where.
- Do not join unrelated facts with `~며/~으나`.
- Avoid inflated meaning, promo words, vague sources, formulaic endings, empty contrast and unexplained triples.
- Final test: read it aloud. If the English sentence shows through, rewrite it.

### 3.4 Guardrails, glossary, josa, UI (dimensions 5, 7, 9, 10)
- **Placeholders:** the prompt says to preserve them and the host is told to check. **No code verifies it.**
- **Glossary:** neighbouring strings act as an implicit glossary. A project's `docs/korean-style.md` replaces the bundled guide entirely; there is no merge.
- **Josa:** forbids `을(를)` notation and recommends a josa library for user-supplied values, without naming one.
- **Numbers, currency, dates:** barely covered.
- **Legal copy:** only the names of legal clauses and quoted source text are exempt from its punctuation rule. Nothing protects legal wording itself.
- **UI components:** strong on tooltips and tours. Toasts, modals, field errors and empty states are named as slots but have no writing pattern. Nothing on loading, form placeholders or CTA pairs.

### 3.5 Examples (dimension 3)
Short good/bad pairs, apparently original and mostly drawn from app and docs contexts. The closest to our domain, and the ones we may **not** reuse.

### 3.6 Weaknesses (dimension 11)
- **Secrets can reach a third party [measured here].** With a dummy file, its `read_file` and `search_code` tools both returned the contents of `.env.local`, the very file where the README tells users to keep API keys. Whether that happens in a run depends on the model requesting it; I did not call an external model. `--no-tools` avoids it. The docs disclose data transfer for Antigravity only, not for the default providers.
- Needs an external key, network access and Node 24, and stops without a key.
- One string at a time: no inventory, approval table or i18n file handling. No tests or evals in the repo.
- Some rules are too rigid for a shared default: nouns for every button, `~할게요` for every system action, and `바뀌게 돼요`, which im-not-ai would flag as a needless passive.
- No built-in 합쇼체 option for B2B, finance or public services.

### 3.7 Takeaways for `ssok`
1. Make the four research steps mandatory, and record the answers in a short context card.
2. Let the host agent write. No external model, key or network.
3. Never open `.env*`, credentials or ignored files during research.
4. Merge project overrides over defaults instead of replacing them.
5. Adopt the function-to-ending matrix, with a second 합쇼체 column.

---

## 4. Conflicts `ssok` must settle

| Topic | im-not-ai | korean-skills | korean-prose-skill | Recommended for `ssok` |
|---|---|---|---|---|
| `~할 수 있다` | Preserve | Often assert | Keep for ability | Keep for ability, permission and risk; drop only as filler |
| Ending variety | Vary | Vary by document | – | **Consistent per slot** |
| Spacing | Fidelity only | Allow irregularity | – | Always correct |
| Passive result | Cut double passive | Cut double passive | `저장됐어요` fine | `저장했어요` and `저장됐어요` both fine; follow neighbours. Ban `되어지다` |
| Buttons | – | – | Nouns | Follow the product; keep CTA pairs parallel |
| Middle dot | Undecided | Pairs only | Near ban | Allow short noun pairs; never join phrases |
| Dash | Reduce | Reduce | Ban | Not in sentences; allowed as an empty-value glyph |
| Edit limit | % by length | 30/50% | – | Exact invariants, no percentage |
| Project rules | – | User rule first | Replace guide | Merge: user → project config → existing majority → default |

---

## 5. Recommended design for `ssok` (dimension 12)

### 5.1 Workflow
1. **Scope.** Use only the files, keys or screen the user named. Count strings before proposing edits.
2. **Research.** Fill a context card per string: slot · trigger · before/after action · variables with sample values and units · neighbours · space limit. Mark unknowns; do not invent a cause.
3. **Classify.** `fix` / `leave` / `ask`. Legal, medical, payment, consent and security text is flag-only.
4. **Rewrite from intent**, in three passes: tells → spelling → consistency.
5. **Propose** a table: location or key · before · after · reason · confidence (오류/권장/취향).
6. **Apply only approved rows**, by exact key or location. Never global find-and-replace; one source string can serve several slots.
7. **Verify by script**, then run the project's own checks.

### 5.2 Invariants to check by script
- Same placeholders with the same names and counts: `{x}`, `{{x}}`, `${x}`, `%s`, `%1$s`, `%@`.
- ICU `plural`/`select` structure and branches intact.
- Same tags, links, line breaks and escapes.
- Same numbers and units, unless the change was explicitly approved.
- Same key set, and the file still parses.
- Negation and modality reviewed whenever 못/안/없/수 있/해야 changes. Flag this one; do not auto-fail.

### 5.3 Original before/after examples (synthesized for `ssok`)
All 12 keep their placeholders and numbers **[measured here]**. The Korean itself still needs a native editor's review.

| Slot | Before | After | Tell removed |
|---|---|---|---|
| Button | 파일 업로드를 진행하기 | 파일 올리기 | 진행하다 wrapper |
| Toast | 프로필 변경 사항이 성공적으로 저장되었습니다. | 프로필을 저장했어요. | Mechanical adverb, passive |
| Field error | 유효하지 않은 이메일 주소가 입력되었습니다. | 이메일 주소 형식을 확인해 주세요. | Blame without a next step |
| Error | 네트워크 문제로 인해 {fileName}의 업로드가 완료되어지지 못했습니다. | 네트워크 문제로 {fileName} 파일을 올리지 못했어요. | Double passive, nominalization |
| Empty state | 현재 표시할 수 있는 알림이 존재하지 않습니다. | 알림이 없어요. | Padding |
| Modal title | 프로젝트의 삭제 | 프로젝트를 삭제할까요? | `~의 삭제` |
| Modal body | 이 작업은 되돌리는 것이 불가능합니다. | 삭제하면 되돌릴 수 없어요. | `~하는 것이 불가능` |
| Tooltip | 이 기능을 통해 당신은 팀원을 초대하실 수 있습니다. | 팀원을 초대할 수 있어요. | 를 통해, 당신, over-politeness |
| Loading | 데이터를 불러오는 작업이 진행되고 있는 중입니다. | 데이터를 불러오는 중이에요. | Stacked progressive |
| Placeholder | 검색어를 입력하여 주시기 바랍니다 | 검색어 입력 | Over-polite request |
| Selection bar | 총 {count}개의 항목이 선택되어졌습니다. | 항목 {count}개를 선택했어요. | Double passive |
| Risk notice | {count}건의 결제에 대한 실패가 발생할 수 있습니다. | 결제 {count}건이 실패할 수 있어요. | Nominalization; **possibility kept** |

**Permission prompts have no safe generic rewrite.** For `원활한 서비스 제공을 위해 카메라 권한을 허용해 주시길 바랍니다`, find the real purpose in the code first. If it is unclear, ask.

### 5.4 Josa around variables
In order of preference:
1. **Put a fixed word after the variable**, so the josa never changes: `{name} 님이`, `{count}개를`, `{fileName} 파일을`.
2. **Rephrase** so no josa follows the variable.
3. **Use a josa helper the project already has**, such as `es-hangul`. Do not add a dependency without asking.

`을(를)` and `이/가` in shipped copy is an error. Note `(으)로`: a final ㄹ takes `로` **[from knowledge]**.

### 5.5 Starter rules for what no source covers
I tested each regex against a few positive and negative strings and all passed. That is a smoke test, **not** a false-positive rate; run them on real i18n files first.

| Rule | Regex | Keep when |
|---|---|---|
| Double passive | `되어(?:지\|진\|질\|집\|져\|졌)` | – |
| Mechanical success adverb | `(?:성공적으로\|정상적으로)\s*(?:저장\|완료\|등록\|삭제\|변경\|처리\|전송)` | Success versus failure is the message |
| Nominalized possibility | `\s것(?:이\|은\|도)\s*(?:불)?가능` | – |
| "Smooth service" filler | `원활한\s*(?:서비스\|이용\|사용\|진행)` | A real performance condition is described |
| Over-polite request | `(?:주시\|하시\|해\s?주)(?:길\|기)(?:를)?\s*바랍니다` | Formal notice in a 합쇼체 product |
| Literal "you" | `당신(?:은\|이\|의\|을\|에게\|께)` | Quoted or creative copy |
| Unresolved josa | `을\(를\)\|이\(가\)\|은\(는\)\|\(으\)로\|을/를\|이/가\|은/는` | Grammar-teaching content |

Remove the `\|` escapes when copying out of the table.

**Rule entry shape** (idea from im-not-ai, fields adapted for UI):

```yaml
id: success-adverb
confidence: 권장
slots: [toast, modal-body]
detect: "성공적으로\\s*(저장|삭제|등록)"
change_when: 완료 사실만 알리면 충분할 때
keep_when: 성공과 실패를 구분하는 것이 핵심일 때
how: 부사를 빼고 완료형으로 쓴다
test_hit: ["성공적으로 저장되었습니다"]
test_miss: ["저장했어요"]
```

### 5.6 Component patterns to write from scratch
These are proposals. Reconcile them with the official-guide cluster.

| Component | Starting pattern |
|---|---|
| Error | What failed + known cause + next action. Omit a cause the code does not know |
| Empty state | What is empty + the one useful action, if there is one |
| Toast | Result only, one sentence |
| Modal | Title asks or names the action; body gives the consequence; the button repeats the verb |
| CTA pair | Parallel forms; no bare `확인` for a destructive action |
| Loading | What is happening; no promised time unless it is known |
| Label / placeholder / helper | Name / example / rule. Never put essential rules only in the placeholder |
| Permission | Concrete benefit at the moment of use + what still works if refused |

### 5.7 Files
- `SKILL.md`: workflow, guardrails and routing only.
- `references/`: `tells.md` · `endings.md` (해요체 and 합쇼체) · `components.md` · `josa-format.md` · `spelling.md`. Load on demand.
- `scripts/check`: invariants and high-precision rules; local, no dependencies.
- Project config: register, glossary, protected terms, exceptions. Merged over defaults.
- `fixtures/`: hits, misses and **strings that must stay untouched**.

### 5.8 Priority

| Priority | Item | From |
|---|---|---|
| P0 | Context card before any edit | JellyBrick |
| P0 | Scripted placeholder, tag, number and key checks | Gap in all three |
| P0 | Approval table; apply approved rows only | Gap in all three |
| P0 | Modality lock; sensitive copy is flag-only | im-not-ai |
| P1 | Rule cards with `keep_when` and false-positive tests | im-not-ai, DaleSeo |
| P1 | Ending matrix with two register profiles | JellyBrick, extended |
| P1 | Component patterns, over-politeness, mechanical adverbs | Gap in all three |
| P2 | Project glossary with counts from existing usage | DaleSeo, extended |
| P2 | Spec validation and install tests for all three hosts | DaleSeo |

---

## 6. Coverage and limits
- **Read in full:** JellyBrick's `SKILL.md`, style guide and README; DaleSeo's three `SKILL.md` files and nearly all references; im-not-ai's `SKILL.md`, quick rules, playbook, validation notes and `checks.py`.
- **Partly read:** im-not-ai's taxonomy (all headings, most bodies), its lexicon (all headwords, selected entries), README, and design notes. Its restore scripts and metrics code were not reviewed line by line.
- **Not tested:** the quality of any skill's rewrites, the repositories' own test suites, and any call to an external model.
- **Not fetched:** 국립국어원 rules. Confirm spacing, unit and josa policy there before publishing.
- Star and fork counts are from the GitHub API on 2026-12-30.
