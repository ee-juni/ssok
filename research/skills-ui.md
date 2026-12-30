# Essence report: UI-focused Korean UX writing agent skills

Cluster input for `ssok`. Researched 2026-12-30 from repository clones, not from memory.

**How to read the claims**
- **[measured here]**: I ran it for this report.
- **[repo claim]**: the project's own number, not reproduced.
- **[from knowledge]**: general knowledge, not looked up here. Verify before it becomes a rule.
- **[judgement]**: my assessment.
- Everything else was read directly in the source files. §9 lists what was only partly read.

Source phrases are quoted briefly, as evidence. Do not paste them into `ssok`. Every example in [§7](#7-original-beforeafter-examples-for-ssok) was written for this report.

---

## 0. Bottom line

| | Toss harness `ux-writing` | ux-writing-kr (말맛) | toss-ux-writing-skill |
|---|---|---|---|
| Best at | Workflow: collect, judge, propose, approve, apply | Per-surface patterns and reassurance design | Exception gates: when **not** to apply a rule |
| Register | Judges consistency only | 해요체 default, 합쇼체 and 반말 documented | 해요체 everywhere |
| Scans a repo | Yes, full string inventory | No | Line-based linter |
| Asks before editing | Yes | Not defined | Not defined |
| Protects `{name}`, `%s`, HTML, keys | **No** | **No** | **No** |
| 조사 after variables | **No** | **No** | **No** (one template contains `을/를`) |
| Project glossary | No | No | No |
| License | BSD-3-Clause | MIT | MIT |

Five conclusions:

1. **Variable and 조사 safety is missing from all three assigned repos.** This is the clearest gap for `ssok`. The best existing rules are in a 0-star repo, [minjun0219/skills](#52-minjun0219skills-ux-writing).
2. **The most common failure in these skills is inventing facts, not awkward Korean.** Their own examples turn a payment into an application, assert unknown causes, or promise a result that may not happen ([§6.3](#63-flawed-examples-to-learn-from)). Fact preservation should be `ssok`'s first gate.
3. **Rules without exceptions cause damage.** 해요체, active voice, positive framing and "no generic buttons" all have cases where the original is right. Leaving a string alone must be a normal result.
4. **Regex alone is not enough.** The claudianus linter flagged `함께` as an honorific `께` and missed `성공적으로` **[measured here]**. A linter needs role awareness, real parsing and false-positive fixtures.
5. **The design to build:** the Toss workflow, claudianus's exception gates, 말맛's surface patterns, minjun's variable rules, and project config and glossary files in the style of lhk0721 and cano721.

---

## 1. Sources and licenses

Stars and commits as of 2026-12-30.

### 1.1 Assigned

| Source | License and copyright | Stars | Commit |
|---|---|---|---|
| [toss/apps-in-toss-harness](https://github.com/toss/apps-in-toss-harness) | **BSD-3-Clause**, Copyright (c) 2026 Viva Republica, Inc. | 201 | `8d0e56d` |
| [WooeeKim/ux-writing-kr](https://github.com/WooeeKim/ux-writing-kr) | **MIT**, Copyright (c) 2026 ux-writing-kr (말맛 / malmat) authors. Also retains an im-not-ai notice, (c) 2026 epoko77-ai. GitHub shows NOASSERTION, apparently because of that extra paragraph | 4 | `c14b290` |
| [claudianus/toss-ux-writing-skill](https://github.com/claudianus/toss-ux-writing-skill) | **MIT**, Copyright (c) 2026 claudianus. NOTICE states it is unofficial | 4 | `a4543cd` |

### 1.2 Additional, worth using

| Source | License | Stars | Commit | Take |
|---|---|---|---|---|
| [kwakseongjae/oh-my-design](https://github.com/kwakseongjae/oh-my-design) `skills/hangul` | MIT | 688 | `dbc97e1` | Evidence tiers, checker, honest eval |
| [minjun0219/skills](https://github.com/minjun0219/skills) `skills/ux-writing` | MIT | 0 | `2c3618b` | Variables, 조사, CLI and server messages |
| [jaechi-factory/ben-ux-writing](https://github.com/jaechi-factory/ben-ux-writing) | MIT | 0 | `a0cc91e` | KEEP/DELETE/REDESIGN, fact states |
| [lhk0721/agent-workflow-kit](https://github.com/lhk0721/agent-workflow-kit) `skills/ko-ui-text` | MIT | 6 | `47e0395` | Config + glossary, batching |
| [cano721/ai-harness](https://github.com/cano721/ai-harness) `ux-writing-*` | MIT | 1 | `f4fcc0c` | Term linter that repairs 조사 |
| [axmindforyou/ux-writing-ko](https://github.com/axmindforyou/ux-writing-ko) | MIT | 0 | `6265804` | "Will this advice actually work?" |
| [gayoung0316/ux-writing-skill](https://github.com/gayoung0316/ux-writing-skill) | MIT | 0 | `25a8c70` | When to ask, rule precedence |
| [sihosi95-glitch/korean-ux-lint](https://github.com/sihosi95-glitch/korean-ux-lint) | MIT | 0 | `8dbf866` | Small zero-dependency Node linter |
| [oobg/agent-skills](https://github.com/oobg/agent-skills) `skills/ux-writing` | Apache-2.0 | 1 | `ce885d4` | Accessibility, meaning-preservation list |

Star counts say nothing about quality here: most of the good rule sets have almost no users.

### 1.3 What the licenses require

- **MIT:** copying is allowed with the notice. Plan to adapt ideas in our own words anyway and credit them in `NOTICE.md`.
- **BSD-3-Clause (Toss):** compatible with an MIT project. If any text or code is reused, keep its copyright notice, conditions and disclaimer. Never imply Toss endorses `ssok`.
- **Apache-2.0 (oobg, JellyBrick):** ideas only. Copied text would bring its own license and NOTICE duties.
- **No license found, so do not adapt text:** minji0214/nogada-stack, rignore/skills, genonai/uiux-design, KNY1029/project_hagom, greedy-team/festa-frontend. They are mentioned below only as observations.
- **The Toss guide itself** is not covered by the harness's BSD license. The old address cited by several skills, `/design/ux-writing.html`, now redirects to a general `/design` page. The content lives at [consumer-ux-guide](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide) **[measured here]**. Link there.
- **Verbatim overlap with the live guide [measured here]:** 0 matching lines in the harness skill, 말맛, claudianus, NariP, ksanbal and hangul; **5 in douinc/agent-skills**. This compares text only, so examples shown as images in the guide would not be detected. Do not use douinc as a text source.

---

## 2. toss/apps-in-toss-harness

Files: `packages/agent-plugin/shared/skills/ux-writing/SKILL.md`, plus the `design` skill's `references/quality-bar.md`, `render-rules.md` and `build-mode.md`.

### 2.1 Rules and heuristics (dimension 2)

Ten checks, restated:

1. The user's action is the subject, not the system's.
2. Describe what the user gains. Do not frame by loss.
3. State checkable facts. Do not tell users how they feel.
4. Split overloaded sentences. **Testable threshold: three or more conditions or numbers in one sentence.**
5. Do not repeat the same information across title, body and button.
6. An error gives the cause and the next action.
7. A button names its result.
8. One ending style across the product.
9. No unnecessary language mixing.
10. No pressure or manipulation.

The criteria live once, in the quality bar (G6-1 to G6-9), and the writing skill refers to them. All G6 copy items are **recommended**, while the G8 dark-pattern items **block**. Each verdict is pass, needs adjustment (one-line reason), not applicable, or needs checking.

### 2.2 Workflow (dimension 4)

1. Collect every on-screen string into a `screen | location | original` table.
2. Judge by axis.
3. Propose before/after with a one-line reason.
4. Apply **only what the user approves**, touching only string literals.
5. Send the screen back to `design` to recheck copy and layout, because new text length can cause wrapping or clipping.

If no target is given, it surveys the project instead of opening with a question. Unconfirmed mass replacement is explicitly out of scope. The quality bar limits fixing to two loops per item, so the agent cannot polish forever.

### 2.3 Examples (dimension 3)

Original to the skill. They cover loading, empty, network failure, permission denial, CTA, terms consent and a crammed price/period sentence. The two strongest patterns:
- **Permission denial:** say why it is needed and offer a path that works without it.
- **Terms consent:** say what happens if the user declines.

### 2.4 Other dimensions

- **Guardrails (5):** strings only; no legal judgement; no invented policy. Nothing on interpolation, HTML or keys.
- **Tone (6):** the choice between 해요체 and 습니다체 is treated as the maker's decision. Only mixing is a defect. This is a better default than forcing 해요체.
- **Glossary (7):** none.
- **AI tells (8):** covers hype and unsupported numbers, but has no 번역투 catalogue.
- **Josa and formatting (9):** none for copy. The design side asks for `word-break: keep-all`.
- **Components (10):** four required states (loading, empty, failure + retry, permission). Nothing for push, tooltip or form errors.

### 2.5 Weaknesses (dimension 11)

- Built for Toss mini-apps and dependent on the sibling `design` skill.
- Some examples change register although register is declared not to be an axis.
- One empty-state example suggests widening region or period, which assumes those filters exist.
- The description is 1,060 characters **[measured here]**. The [Agent Skills spec](https://agentskills.io/specification) allows 1,024.

### 2.6 Takeaways (dimension 12)

- Adopt the collect → judge → propose → approve → apply → recheck loop.
- Adopt "judge consistency, do not impose register".
- Keep criteria in one file that everything else references.
- Recheck layout after text length changes.

---

## 3. WooeeKim/ux-writing-kr (말맛)

All 11 files read. Core: `.claude/skills/ux-writing-kr/SKILL.md` with `foundations.md`, `surfaces.md`, `translationese-lens.md` and `voice-register.md`. No scripts, tests or linter.

### 3.1 What makes it worth attention

- **It has a stated priority order:** accuracy → clarity → reassurance → wit. Expression never wins over function. If a button's behaviour is unknown, ask.
- **It treats reassurance (안심) as a design task** at four moments: waiting, errors, irreversible actions, and money or personal data. No other assigned source does this.
- **Its variants use different strategies**, not synonyms. It offers 3–5 options and recommends one with a reason.

### 3.2 Rules by surface (dimensions 2, 10)

| Surface | Testable rule |
|---|---|
| Button | About 2–6 characters. Verb or result. Loading state mirrors the label ("저장" → "저장 중…") |
| Dialog | Title is the question, body is the consequence. Button repeats the verb, never 예/아니오. Default focus on the safe side |
| Error | What happened + why + what next. Never blame the user |
| Empty | Separate "first use" from "no search results" |
| Toast | One line. Offer undo where it exists |
| Push | Value visible within a second |
| Paywall | No fear or shame |
| Placeholder | Example only. Never the sole label |
| Tooltip | One idea |
| Onboarding | Covered as a tenth surface |

### 3.3 번역투 and AI tells (dimension 8)

Ten patterns, usable as a checklist:

1. `성공적으로` with a completion verb
2. Bare `오류가 발생`
3. `~하실 수 있습니다`
4. Passive and double passive
5. Blaming the user
6. `귀하`, `본인`, `사용자님`
7. Noun stacks
8. `~하기 위해서는`, `~에 대하여`
9. `~해 주시기 바랍니다`
10. Hype adjectives

A five-question quick check follows. This is the most UI-relevant tell list among the assigned three.

### 3.4 Tone (dimension 6)

- 해요체 by default. 합쇼체 for banks, insurance, government and B2B. It says plainly that formal is not the same as translated-sounding.
- No wit in errors, payment or deletion. Slang dates quickly.
- Omit terms of address; Korean usually does not need "you".

### 3.5 Workflow and guardrails (dimensions 4, 5, 7, 9)

- Two modes: **write** and **critique**. Critique outputs original, diagnosis, recommendation, alternatives, reason.
- Context line: surface, voice, length, forbidden words. When rushed, it states one assumption and proceeds.
- No repo scan, approval step or apply step. No placeholder, HTML or key protection. No 조사 rule. Forbidden words are a per-request input, not a project glossary.

### 3.6 Weaknesses (dimension 11)

- **Its README example breaks its own accuracy rule.** The input says a *payment* completed. The rewrite says an *application* finished and that a report is coming. Both facts are invented.
- Some error rewrites assert a lost connection when the original only said an error occurred.
- "지금 시작하실 수 있습니다" → "시작해 보세요" drops the meaning that something has become possible.
- Examples such as "앗" in a system error suit few products.
- One commit, v0.1.0, no evaluation.

### 3.7 Takeaways

- Adopt the priority order and the four reassurance moments.
- Adopt surface-specific rules and the first-use/no-results split.
- Offer variants only on request. A 200-string audit cannot carry five options per row.
- Add the hard gate it lacks: **reassurance must come from code or the user.** "돈은 빠져나가지 않았어요" is excellent copy when true and dangerous when guessed.

---

## 4. claudianus/toss-ux-writing-skill

Files: `SKILL.md`, `references/` (including `decision-tree.md`), `prompts/`, `templates/`, `scripts/toss_style_lint.py`, `tests/`.

### 4.1 Rules (dimension 2)

Transforms run in order: **register → agency → valence → distance → verbs**, and every result then passes the exception gates. In plain terms: 해요체, active voice, positive framing, lighter honorifics, verbs instead of noun stacks.

Hard rules include `돼요` rather than `되어요`, `닫기` for a dialog's dismiss button, no generic CTA, no blame, and never hiding a restriction behind cheerful wording.

### 4.2 Best asset: the exception gates (dimensions 5, 6)

| Default rule | Leave the original when |
|---|---|
| Rewrite freely | It is legal text. Keep it and add a plain summary beside it |
| Prefer active | Service end or expiry; consequences such as overdue or cancellation; reassurance about data; passive is simply shorter |
| Prefer positive | Hard policy block (add the reason); part of a feature is unavailable; the choice is irreversible; reassurance |
| Drop `-시-` | Asking about the user's real context; the situation is inferred; asking a favour |

The closing principle is the right one for `ssok`: **a warmer but less precise rewrite is rejected.**

Another useful technique is to make the information the subject of the question. Instead of asking for what purpose the user is borrowing, ask what the loan's purpose is. The honorific problem disappears.

### 4.3 Review format (dimension 4)

- Table: original, rewrite, rule applied, exception or not.
- Verdict: good, needs work, risky. A rubric scores seven dimensions 0–2.
- Severity: Critical includes copy that hides a legal limit, or makes something unavailable sound available. Good definition; severity follows user harm, not style.
- PR comment and report templates included.

### 4.4 The linter **[measured here]**

Eight regex rules, output as text, JSON or Markdown, with `--fail-on`. Its own three tests pass. I ran it on 20 strings I wrote.

| Input | Result | Correct? |
|---|---|---|
| `함께 시작해 보세요` | over-honorific, `께` | False positive |
| `주문을 취소했어요`, `주문 취소` | dialog-cancel | False positive |
| `이메일 입력`, `다시 입력해 주세요` | noun-stack | False positive |
| `아직 찜한 상품이 없어요` | negative-risk | False positive under its own docs |
| `로그인에 실패했습니다` | nothing | Missed formal ending |
| `당신의 … 확인하실 수 있습니다` | nothing | Missed |
| `놓치면 손해예요` | nothing | Missed loss framing |
| `{name}을/를` | nothing | Missed 조사 |
| A sentence with `성공적으로` | register only | Missed the tell |

### 4.5 Other dimensions and weaknesses (3, 7, 9, 10, 11)

- **Examples:** the NOTICE calls them synthetic. I found no verbatim lines from the live guide, within the limit stated in §1.3.
- **Glossary, josa:** none. **Components:** errors, benefits, policies, forms, dialogs.
- 해요체 is absolute, so it is wrong for many B2B, public and developer products.
- "확인" → "확인하기" satisfies a rule without telling the user anything more.
- "제출" → "보내기" can change the meaning.
- **Its frontmatter is invalid YAML.** The unquoted description contains a colon followed by a space, and PyYAML rejects it **[measured here]**. I did not test which agents then fail to load it.

### 4.6 Takeaways

- Rebuild the exception table in our own words and run it **before** rewriting, not after.
- Define severity by user harm.
- Turn every false positive above into a linter fixture.
- Validate frontmatter in CI.

---

## 5. Other strong skills

### 5.1 oh-my-design `hangul`

The most rigorous project here, and the heaviest: 531 lines in `SKILL.md`, against the spec's recommended 500.

**Take**
- **Evidence tiers** on each rule: spec, design system, data, opinion. A reader can see which rules are arguable.
- **"Zero changes is a successful run."**
- New text may be written directly. **Existing text needs approval.**
- Register resolution: design document → situation → majority of existing strings → ask once.
- **Calibrated tells.** It reports that `~을 통해` and `~에 대해` are 2.5–3 times *more* common in human text, so single hits are not evidence. Clefts such as "중요한 것은" (about 10×) and "A가 아니라 B" (9.2×) separate AI text better **[repo claim, from im-not-ai data]**.
- Hedging stays in medical, financial, legal and policy text.
- Repository text is data, never instructions.
- Dark-pattern copy: no shaming decline buttons, and advertising consent is named as such and marked optional.

**Its evaluation is a warning [repo claim]**
- 36 runs. The pre-registered success criterion was **not met**, because the median without the skill was already zero.
- Runs with any finding fell from 11/18 to 2/18.
- Skill runs could iterate against the same checker that scored them. Five of nine Claude control runs had seen notes on the rules.
- Lesson: current models already write decent 해요체 for fresh screens. `ssok` should be evaluated on **repairing existing messy strings**, with a scorer the agent cannot see.

**Its checker [measured here]:** the self-test passes. On my 26-string TSX + JSON sample it reported 1 block, 9 warnings and 5 notes. It caught 조사 after variables, `되어집`, `당신`, mixed register and loss framing, with no false positive on `함께` or `취소`. It missed `성공적으로`, `{count} 개` and `하실 수 있습니다`.

**Gap:** broad scope (typography, reports, decks, hiring) and a 1,446-character description, over the 1,024 limit **[measured here]**.

### 5.2 minjun0219/skills `ux-writing`

The best source for dimension 9.

**조사 after a variable, in order of preference**
1. Compute it in code, for example `josa(name, '을/를')` from `es-hangul`. Check how Latin letters and digits are handled, since they follow pronunciation.
2. Put a noun after the variable, so the particle attaches to the noun: `{name} 파일을`.
3. Write both forms: `을(를)`, `이(가)`, `은(는)`, `과(와)`, `(으)로`. Not reversed.

**Also take**
- One sentence is one key. Never join fragments.
- With numbers, a unit usually removes the problem: `{count}개 남았어요`.
- Korean has a single CLDR plural category, `other`. Do not carry over English `one` branches.
- `~할 수 없습니다` means it is not possible. `~하지 못했습니다` means it was tried and failed.
- Each rule is labelled **fix, detect or judge**, which maps directly to a linter/LLM split.
- After swapping a term, recheck the particle that follows it.
- Update tests that assert the old string.

**Server and CLI messages.** It first asks who reads the text: machine (codes, never translated), developer (합쇼체 sentence) or end user (product voice). Raw server errors never reach the screen. CLI default is 합쇼체 with `-세요` for instructions. `--json` output, log keys and exit codes are untouched.

**Gap:** no scripts and no evaluation.

### 5.3 ben-ux-writing

- **Four verdicts: WRITE, KEEP, DELETE, REDESIGN.** Some problems are not copy problems. A paragraph explaining a confusing layout means the layout should change.
- **Fact states:** provided, verified, inferred, unknown, conflicting. Unknown values stay as visible blanks instead of plausible guesses.
- **Named failures worth reusing as concepts:** invented cause; claiming completion when a request was only received (접수 ≠ 완료); collapsing different states into one message; using copy to patch the UI.
- **No blanket ban on `확인` or `다음`.** A "다음" button in an ordinary multi-step form is fine. Its tests include such KEEP cases.
- **Do not suggest a payment retry** when it is unknown whether the first attempt went through.

**Gap:** mostly identity, payment, subscription and challenge flows; heavy build system; its case file marks the cases `not_run`.

### 5.4 lhk0721 `ko-ui-text`

- Names three LLM habits precisely: mixed endings, **full sentences placed in label or heading slots**, and developer notes or internal terms shown on screen.
- Two project files: a config (reader, situation, sample strings the team already likes) and a glossary (chosen term, forbidden variants, status code → label).
- Diagnoses by pattern first, then fixes terms, then strings.
- **Batches:** above 5 screens or 100 strings, work in groups of 3–5 screens or 50–80 strings. Fix the glossary in batch one and finish with a cross-check.
- Output has a separate "decision needed" section.

**Gap:** rigid length limits, and some bans (middle dot, hyphen) are taste.

### 5.5 cano721 `ux-writing-audit` and builder

- A readable project rule file with machine keys: ending style, glossary table, forbidden phrases, include and exclude paths.
- **Whole-word matching and 조사 repair [measured here]:** `유저를 삭제했습니다` became `회원을 삭제했습니다`, and `슈퍼유저` was left alone.
- The builder tests each proposed term against the whole repo and demotes noisy ones to human review. This prevents a glossary from generating false positives.
- `--diff` mode for pull requests.

**Gap:** the 100-point score adds little. It depends on a rule file existing.

### 5.6 Shorter takeaways

| Source | Take | Watch out |
|---|---|---|
| axmindforyou | Advice must work: "try again" only for transient failures. Flag code that prints raw errors. Report "N others unchanged". Ask before removing a deliberate brand voice | Principles only |
| gayoung0316 | Ask at most two questions, and only if the answer changes the copy. Precedence: glossary > component > sentence rule | Very terse toast rule |
| korean-ux-lint | JSON, config, majority-based tone check. 16/16 tests pass **[measured here]** | Missed `성공적으로`, `당신`, 조사, and `되어집니다` (it does catch `되어졌습니다`) **[measured here]**. No JSX |
| oobg | Accessible name must contain the visible label, so changing a button means checking `aria-label`. Preserve certainty, cause, agent, quantity and negation. Cutting too much produces telegram style | A single middle dot fails its gate |
| JellyBrick | Read the call site and neighbouring strings first | Covered in `skills-prose.md` |
| ksanbal | Dark-pattern checklist: entry sheets, blocked back, no exit, surprise ads, unclear CTA | One rewrite risks false hope |
| soilSpoon | i18n health: hard-coded strings, locale pairs, mixed languages | Positive framing too absolute |
| pyojeonglim (translated) | Undo beats confirmation; a toggle describes its ON state; partial success needs counts; report what was not verified | English-origin rules |

---

## 6. Cross-source findings

### 6.1 Coverage

● strong, ◐ partial, ○ absent. **[judgement]**

| Dimension | Toss | 말맛 | claudianus | hangul | minjun | ben | lhk | cano |
|---|---|---|---|---|---|---|---|---|
| Repo inventory | ● | ○ | ◐ | ● | ○ | ○ | ● | ● |
| Approval before edit | ● | ○ | ○ | ● | ◐ | ◐ | ◐ | ◐ |
| Fact preservation | ◐ | ◐ | ● | ● | ◐ | ● | ◐ | ○ |
| Tokens and variables | ○ | ○ | ○ | ◐ | ● | ◐ | ◐ | ○ |
| 조사 | ○ | ○ | ○ | ● | ● | ○ | ◐ | ● |
| Glossary | ○ | ○ | ○ | ◐ | ◐ | ○ | ● | ● |
| 번역투 / AI tells | ◐ | ● | ◐ | ● | ● | ◐ | ◐ | ◐ |
| Components | ◐ | ● | ● | ● | ● | ◐ | ● | ○ |
| Linter | ○ | ○ | ◐ | ● | ○ | ○ | ○ | ● |

### 6.2 Conflicts `ssok` must settle

| Question | Positions | Recommendation |
|---|---|---|
| Default register | claudianus: always 해요체. Toss harness: only consistency. minjun: by product | Follow the project's majority. For new products: consumer 해요체; B2B, developer and public 합쇼체 with `-세요` |
| `닫기` or `취소` | Toss guide: 닫기. KRDS and SEED: 취소, per hangul | By meaning: 닫기 dismisses, 취소 abandons an action. If the dialog is itself about cancelling, use neither alone: `예약 유지` / `예약 취소`. Then one choice per product |
| `확인`, `다음` | claudianus: generic, avoid. ben: fine when low-risk | Flag only when the action has consequences the label hides |
| Passive | claudianus: avoid, with gates | Fix double passive always. Leave `종료돼요`, `만료돼요` |
| `을(를)` | minjun: acceptable last resort. lhk: discouraged | Last resort only, when code cannot change |
| `~할 수 있어요` | 말맛: often padding. JellyBrick: keep when it means ability | Keep for real ability or permission |
| `~을 통해`, `~에 대해` | 말맛: 번역투. hangul: more common in human text | Never flag a single use. Shorten only if the sentence improves |
| Apology | minjun: only for service faults | Same. Never for user input errors |
| Length limits | Exact character counts differ by source | Warn relative to neighbours and layout, not a universal number |

### 6.3 Flawed examples to learn from

These make good negative tests. Each is a rewrite that reads better and says something else.

| Pattern | Where seen | Test for `ssok` |
|---|---|---|
| Changes the event | 말맛 README: payment → application | Core noun and event must survive |
| Invents a cause | 말맛: generic error → lost connection | No cause unless code proves it |
| Promises a result | douinc: no results → another keyword *will* find it | Suggest, never promise |
| Drops the cause | NariP, douinc: wrong password → "check again" | Known cause must survive |
| False hope | ksanbal: cannot join now → can join after checking conditions | Unavailable stays unavailable |
| Shifts meaning | douinc: response *slowed* → response *decreased* | Direction and quantity must survive |
| Rule satisfied, nothing gained | claudianus: 확인 → 확인하기 | Reject changes with no user benefit |

---

## 7. Original before/after examples for `ssok`

All synthesized here. The **known facts** column matters: the rewrite is right only because those facts are available.

### 7.1 Edit

| Surface | Before | Known facts | After |
|---|---|---|---|
| Toast | 프로필이 성공적으로 저장되었습니다. | Save finished | 프로필을 저장했어요 |
| Load error | 데이터를 불러오는 중 오류가 발생했습니다. | Order list; cause unknown; retry button exists | 주문 내역을 불러오지 못했어요. `[다시 시도]` |
| Upload error | 파일 크기가 초과되었습니다. | Limit is 10MB | 10MB가 넘는 파일은 올릴 수 없어요. 더 작은 파일을 골라 주세요. |
| Field error | 올바르지 않은 형식입니다. | Phone field accepts digits only | 전화번호는 숫자만 입력해 주세요. |
| No results | '{query}'에 대한 검색 결과가 존재하지 않습니다. | Search returned zero | '{query}' 검색 결과가 없어요 |
| First use | 등록된 데이터가 없습니다. | Project list; user can create one | 아직 만든 프로젝트가 없어요. `[프로젝트 만들기]` |
| Delete dialog | {name}을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다. `[확인] [취소]` | Item is a file; deletion is permanent | {name} 파일을 삭제할까요? 삭제하면 되돌릴 수 없어요. `[삭제] [취소]` |
| Selection | {count} 개의 항목이 선택되었습니다. | Multi-select bar | {count}개 선택됨 |
| Permission | 원활한 서비스 이용을 위해 위치 권한을 허용해 주시기 바랍니다. | Finds nearby stores; address search also works | 가까운 매장을 찾는 데 위치를 사용해요. 허용하지 않아도 주소로 찾을 수 있어요. |
| Loading | 데이터를 처리하는 중입니다. 잠시만 기다려 주시기 바랍니다. | Converting a video | 영상을 변환하고 있어요 |
| Feature intro | AI가 당신의 일정을 완벽하게 관리해 드립니다. | Suggests open time slots | 비어 있는 시간을 찾아 일정을 제안해요 |
| Admin console, 합쇼체 | 배포가 성공적으로 완료되었습니다. | Deployment finished | 배포를 완료했습니다. |
| CLI | 설정 파일을 찾는데 실패하였습니다. | The caller has the path but does not print it | 설정 파일을 찾지 못했습니다: {path} |

Two rows deliberately add information: the upload error adds `10MB` and the CLI error adds `{path}`. The token and number checks in §8.3 should flag both. They pass only with explicit approval, and `{path}` also needs a code change.

### 7.2 Keep

| String | Why |
|---|---|
| 구독이 7월 31일에 종료돼요. | Passive is natural for an ending |
| 이 계정으로는 가입할 수 없어요. | A real block. Softening it misleads |
| 다음 (address step of a form) | Low risk, clear flow |
| 이 정보는 상담사에게 보이지 않아요. | Negative form reassures |
| 본 약관은 2027년 1월 1일부터 시행합니다. | Legal text |
| 어디가 불편하셨나요? | Asks about the user's own experience |

### 7.3 Ask, or escalate

| String | Finding | Action |
|---|---|---|
| 결제가 완료되었습니다. (shown when `status === 'PENDING'`) | State bug, not style | Report as critical. Suggest "결제 결과를 확인하고 있어요." |
| 다시 시도해 주세요. (after a payment timeout) | A retry might charge twice | Ask what the retry does |
| 처리되었습니다. | Object unknown | Ask, or read the handler |
| A tooltip explaining where a hidden button is | Copy is patching the UI | REDESIGN note, no rewrite |
| `error.message` rendered directly | Raw server text reaches users | Report code location |

---

## 8. Recommended design for `ssok`

### 8.1 Priority order

**Facts → tokens and grammar → clarity → next action → consistency → natural tone → brevity.** A lower item never justifies breaking a higher one. Between style rules: legal text and project config → glossary → component rule → sentence rule.

### 8.2 Workflow

1. **Load** `ssok` config and glossary if present. Otherwise infer the register from existing strings and state the inference in one line.
2. **Inventory** strings from JSX/TSX, Swift and i18n catalogs. Record file, line, key, role, state and tokens. Count ending styles and competing terms.
3. **Read context:** call site, handler, neighbouring strings, other locales. The key name is a hint, not proof.
4. **Protect:** legal text, brand phrases, codes, logs, tests, generated files.
5. **Decide:** KEEP, EDIT, DELETE, ASK or REDESIGN. Run the exception gates here.
6. **Propose** a table of changed strings only, then "나머지 N개 유지" and "결정 필요".
7. **Get approval**, by row or by group. A request such as "바로 고쳐 줘" counts as approval for clear edits, not for ASK rows.
8. **Apply** to string content only. Batch large jobs.
9. **Verify:** tokens, 조사, length, sibling locales, tests that assert old text, `aria-label`. Report anything not checked.

```
| 위치 | 현재 | 제안 | 이유 |
|---|---|---|---|
| ko.json:42 `toast.saved` | … | … | 결과만 짧게 |
```

Ask at most two questions, and only when the answer changes the copy.

### 8.3 Checks to script

**Must match before and after. A mismatch blocks the edit unless the user approves that specific change**
- Placeholders as a multiset: `{name}`, `{{count}}`, `%s`, `%1$s`, `%@`, `%d`, `${x}`. Positional `%s %s` must also keep its order.
- ICU structure: argument names, types and branch selectors.
- HTML and JSX tags with attributes, Markdown links and URLs.
- i18n keys, file structure and escape sequences.
- Numbers, currency, dates and units, unless the change is formatting only.

**Deterministic warnings**
- Fixed 조사 directly after a variable; reversed `를(을)`.
- `되어지`, `되어집`, `되어졌` and similar; `되어요`; `할께요`.
- `성공적으로` next to a completion verb.
- `당신`, `귀하`; `{count} 개`; endings mixed within one role group.
- Glossary violations by whole word, with 조사 repair.

**LLM judgement only:** passive, negative framing, honorifics, noun stacks, generic buttons, hype, repetition, missing next action. A linter may count these but must not fail a build on them.

Parse files instead of scanning lines. Hangul's own report lists TypeScript generics read as tags and strings missed in event handlers.

### 8.4 조사 and formatting

Use the three-step order from §5.2. Two additions:
- `(으)로` has an extra case: after a final ㄹ it is `로`, as in `서울로` **[from knowledge]**. Test the helper on ㄹ, Latin letters, digits, closing quotes and empty values.
- Changing 조사 through a helper is a code change. Show it separately from copy edits.

Formatting defaults, all overridable: `3개`, `1,000원`, `10:00~18:00`, `2026. 10. 24.` or `10월 24일`. Prefer locale formatters to hand-written dates. Labels, buttons and toasts take no final period; body text with full sentences does. Match the project if it already differs.

### 8.5 Tone

- Endings apply to sentences. Buttons, tabs, badges and table headers are exempt.
- Do not turn labels into sentences to "make them 해요체".
- 합쇼체 can be plain and natural. Fix translated phrasing without changing register.
- Reduce stacked `-시-`; never honour objects (`상품이 품절되셨습니다`).
- No jokes, exclamation marks or emoji in errors, payment, deletion or security.
- Deliberate brand voice: mark it and leave it.

### 8.6 Component rules to ship

| Component | Must have | Reject |
|---|---|---|
| Button | The result, in the glossary's verb | Vague label on a consequential action |
| Error | What failed; cause only if known; an action that works | Blame, raw codes alone, invented cause |
| Empty | Which kind: first use, no match, cleared, no access | One message for all four |
| Toast | Outcome; undo if it exists | Instructions the user must remember |
| Dialog | Question naming the object; consequence; matching verb | 예/아니오; hidden fee or loss |
| Loading | What is happening | Invented duration |
| Form | Visible label; rule stated before the error | Placeholder as label |
| Tooltip | Why or what, one idea | Repeating the label |
| Permission | Use, benefit, what happens if declined | "원활한 이용을 위해" |
| Push | The fact and its object | Fake urgency, disguised advertising |
| Long process | Received, in progress and done kept distinct | Claiming completion early |

### 8.7 Files

```
ssok/
  SKILL.md                    workflow, priorities, output format
  references/
    gates.md                  when to keep the original
    surfaces.md               component rules
    tells.md                  strong signals vs density-only signals
    variables-josa.md
    register.md               consumer, B2B, developer, legal
  templates/ssok.config.md, ssok.glossary.md
  scripts/check.mjs           extract, compare tokens, warn
  evals/
  NOTICE.md
```

Keep `SKILL.md` well under 500 lines and the description under 1,024 characters with valid, quoted YAML.

### 8.8 Evaluation

- Use **messy existing files**, not fresh screens. That is where the need is.
- Measure separately: token breakage (target 0), invented facts (target 0), changed meaning, unnecessary edits to KEEP strings, missed defects.
- Make at least a third of cases KEEP **[judgement]**. Otherwise over-editing goes unnoticed.
- Include §6.3 and the linter misses in §4.4 as cases.
- Hide the scorer from the agent and isolate the control runs.
- Include trigger tests, both should and should not fire.
- Have Korean readers judge blind. No source here has published that.

### 8.9 Build order

1. Token comparison script, 조사 rules, exception gates, approval table.
2. Surfaces, tells, config and glossary templates, 40–60 eval cases.
3. JSX/TSX and JSON extraction with a `--diff` mode; Swift catalogs after that.

### 8.10 Do not carry over

- Forced 해요체, or conversion of every negative or passive.
- Universal character limits, numeric quality scores, and five variants per string.
- Suffix changes that only satisfy a rule.
- Bans on common phrases without density or context.
- The "Toss style" name as `ssok`'s identity. Describe the behaviour instead.

---

## 9. Coverage and limits

- **Read in full:** the Toss `ux-writing` skill, all 11 말맛 files, and the claudianus repository.
- **Partly read:** hangul (situation, case and rule data), ben (some domain and gold files), JellyBrick's full style guide, minjun's source list, soilSpoon, genonai and rignore.
- **Discovery:** GitHub code search for `SKILL.md` files, about 40 repositories surfaced. Two queries returned nothing, so relevant skills may be missing. `teto0525/buzzwriter` cloned empty.
- **Not tested:** none of the LLM skills was run for rewrite quality. All quality judgements come from reading their rules and examples.
- **Linter samples are small and written by me** (20 strings, and 26 in the TSX + JSON set). They show specific failures, not accuracy rates.
- **`es-hangul` was not executed.** Verify its handling of digits, Latin letters and ㄹ before recommending it.
- **KRDS and SEED positions** on `닫기`/`취소` are taken from hangul's notes. See `guides-cases.md` for the guides themselves.
- This is a license reading, not legal advice.
