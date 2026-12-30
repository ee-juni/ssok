# Official Korean UX Writing Guides & Practitioner Cases: Essence Report for `ssok`

- Researched: 2026-12-30. Every source marked "read" was fetched directly. The main pages were read in full, along with the Do/Don't **images** on the Toss and Apps-in-Toss pages, where many of the actual answers live. Three were read in part: the SEED component specs (copy-related passages), the Microsoft PDF (sections named below), and the Digital Insight article (first two thirds or so).
- Evidence labels: **[S]** stated by the source · **[I]** my inference or recommendation · **[X]** example I wrote for this report, safe to adapt into `ssok`.
- Source examples are described, not reproduced. The few short quoted fragments (single endings, button labels) are for analysis only. Do not lift them into `ssok`.

## 0. The ten things that matter

1. **The guides are mostly about subtraction and next steps, not tone.** Remove empty words, then empty sentences, then information the user doesn't need yet. For errors, say what to do next.
2. **Sentence-only polishing has a ceiling.** In the Brunch test, no rule set moved 22 AI drafts closer to the author's own edits. The missing input was role, reader vocabulary, and message. In UI terms: component, trigger, actor, next screen.
3. **"Active voice" is the most dangerous rule to automate.** `됐어요 → 했어요` changes who did it. Check the actor in code first.
4. **"Positive phrasing" is the second most dangerous.** It can hide a real restriction. Apps-in-Toss itself lists the cases where the negative must stay.
5. **Register is a project setting, not a universal truth.** Apps-in-Toss: 해요체 everywhere. Daangn: 해요체, but 합니다체 for automated cautionary messages. Microsoft: `-세요` plus `-니다`, with `-십시오` for legal text.
6. **A glossary beats more rules.** The Maily team puts it at about 70% of bot quality. That is a gut estimate, but it fits Woowahan's reason for dropping off-the-shelf spell checkers.
7. **Every suggestion needs a reason tied to a rule ID, and "not covered, ask a human" must be a valid result.** Both in-house bots converged on this.
8. **Write rules as conditions and decision trees with O/X pairs.** The Maily follow-up found that agents obey glossary and spacing rules but skate over advice such as "be customer-friendly".
9. **None of the Korean company guides covers particles after variables.** Microsoft's Korean guide does. This is a clear opening for `ssok`.
10. **Sometimes the right fix is not copy.** Hide the impossible option, swap a toast for a dialog, add a button. `ssok` should report these separately and not silently change UI.

## 1. Sources, licenses, attribution

| # | Source | Status | License / rights | What `ssok` may do |
|---|---|---|---|---|
| 1 | [Toss: 8 writing principles](https://toss.tech/article/8-writing-principles-of-toss) (김자유, 2022-11-15) | Read, incl. images | No reuse license on the page. Treat as all rights reserved | Ideas only, own words, link as inspiration |
| 1b | [Toss: 6 error-message principles](https://toss.tech/article/how-to-write-error-message) (2022-09-21) | Read, incl. images | Same | Same |
| 1c | [Toss: turning guidelines into a system](https://toss.tech/article/introducing-toss-error-message-system) (2022-11-04) | Read | Same | Same |
| 2 | [Apps-in-Toss UI/UX guide](https://developers-apps-in-toss.toss.im/design/consumer-ux-guide.md) | Read, incl. 18 images. `/design/ux-writing.md` redirects here | No text license found. Graphics are explicitly Viva Republica IP, partner use only | Ideas only. Never ship its images or examples |
| 3 | [Daangn SEED: Writing](https://seed-design.io/foundations/writing), [Voice and Tone](https://seed-design.io/foundations/voice-and-tone), 16 component specs, Loading pattern | Read | Docs source is in [`daangn/seed-design`](https://github.com/daangn/seed-design), whose root LICENSE is **Apache-2.0**, © 2021 Danggeun Market Inc. No separate docs license found | Reuse is possible under Apache-2.0 with its notices. Simpler for an MIT repo: ideas only |
| 4 | [Woowahan: AI UX writer 제민희](https://techblog.woowahan.com/23836/) (장민우·이재원, 2025-11-11) | Read | No reuse license found | Workflow ideas only |
| 5 | [GeekNews topic 28869](https://news.hada.io/topic?id=28869) (2026-04-25) | Read. It is a **summary** and has no comments | User post | Cite the original instead |
| 5b | Original: [Maily, Product Makers Note #11](https://maily.so/makersnote/posts/d5rywkl4z1w) (2026-04-22) | Read | © 2026 Product Makers Note | Ideas only |
| 5c | Follow-up: [Note #21, why AI skips well-written docs](https://maily.so/makersnote/posts/xyow3pw9r28) (2026-07-08) | Read | Same | Ideas only |
| 6 | [Brunch @ainote/275](https://brunch.co.kr/@ainote/275) (tested 2026-11-13) | Read | No reuse license found | Findings with citation |
| 7a | [Microsoft Korean Localization Style Guide](https://aka.ms/korean-styleguide) (PDF, 55 pp.) | Read voice, grammar, error and placeholder sections | No open license stated. Treat as proprietary | Ideas only |
| 7b | [KRDS error pattern](https://www.krds.go.kr/html/site/global/global_07.html) and [feedback pattern](https://www.krds.go.kr/html/site/global/global_05.html) | Read | Footer: © 2023 MOIS, all rights reserved. I could not retrieve the copyright-policy text | Ideas only |
| – | KB 고객언어 가이드 (PDF) | **Not read.** kbthink.com reset every connection | – | Worth a manual look: search results show sections on amounts, dates, units, spacing |
| – | Banksalad | Search found no public guide | – | – |

Context: [Digital Insight on public-sector UX writing](https://ditoday.com/public-ux-writing/) argues that simpler *words* are not the goal, a simpler *service* is. That supports point 10 above.

## 2. What makes each source good

### 2.1 Toss: 8 principles + 6 error principles

**Essence:** a layered system: core value → principle → guideline → template → system. Principles only set direction. A guideline is what makes a pass/fail call (for example, "this specific word is filler"). [S]

| Principle | Testable form for `ssok` [I] |
|---|---|
| Predictable hint | Can the label be matched to the handler's real result? A survey behind a button that promises payment fails |
| Weed cutting | Delete the word. If meaning, tense, and condition survive, leave it out |
| Remove empty sentences | Does the description only restate the title? Drop it |
| Focus on key message | Between options, show only the *difference* |
| Easy to **speak** | Read it aloud. Eye-readable but unspeakable text fails: Sino-Korean piles, `~로 인한`, `~을 통해`, `~이 가능하며` |
| Suggest over force | Does leaving or declining carry a loss threat? Keep the fact, drop the threat |
| Universal words | No memes, in-group slang, or age- and trade-bound terms |
| Find hidden emotion | Is this a milestone or a painful moment for the user? Used sparingly |

Three of these are one idea at three scopes: weeds in a **sentence**, in a **screen**, and across **screens**. That is a ready-made pass order. [S]

**Error messages, in order** [S]: Is the error avoidable? → Is the component right? → Does it give a fix? → Is it in the user's terms? → Is the fix one tap away? → Is the negative feeling minimized? Content is **situation + reason + solution**.

- Toss accepts deliberate vagueness for login security, but still tells the user whether they can fix it. `ssok` must never "improve" an auth error into revealing which credential was wrong.
- A toast disappears in a few seconds, so a three-part explanation belongs in a dialog.
- Fixing hundreds of errors one by one exposed repeating situations, which became templates with **exception variants** (maintenance with no known end time, or only two minutes long). Then a code library and a design-tool search put them where people work.

**Weakness:** principles are not lint rules, and the author says so. No coverage of variables, particles, i18n, B2B or register choice. Examples are Toss consumer finance.

### 2.2 Apps-in-Toss guide

**Essence:** the most *mechanical* of the Korean guides, and the only one with a serious **exceptions** section. Dark patterns can block launch.

| Rule [S] | Exception given by the same guide [S] |
|---|---|
| 해요체 for every string, in every context | None. Clear brand choice, not general Korean law |
| Active over passive | Service end or expiry; consequences for the user (overdue, terminated, applied); reassurance |
| Positive over negative | Policy block (give the reason); only some features blocked; result of a user choice; reassurance |
| Drop `-시-`, `계시다`, `여쭈다`, `께` | Asking from known user context; guessing the user's situation; asking a favor (surveys) |
| No `명사 + 명사` chains: use a verb, or at least `명사가 ~해서` | – |
| Contract: `되어요 → 돼요`, and drop avoidable `-었-` syllables | – |
| Dialog's left button is `닫기`, because `취소` can read as cancelling the user's task | See conflict C2 |

Two techniques worth keeping:
- **Reframe instead of stripping.** If removing `-시-` sounds rude, make the wanted information the subject (ask what the purpose *is*, not for what purpose the person is doing it).
- **Swap the verb, not only the voice.** A plain intransitive verb (rise, leave) often beats a passive or `-아/어지다` form.

**Dark patterns that touch copy** [S]: no exit option; CTA that repeats the benefit instead of naming the next step; hype above the CTA. Interruptive sheets on entry and back are UX findings, not copy fixes.

**Weakness:**
- The rules are partly locked in images with no alt text, so an agent reading only the Markdown gets headings without the answers.
- One exit-dialog example changes the *offer and the button action*, not just the wording. An agent imitating it would alter product behavior. [I]
- Universal 해요체 does not fit legal, public-sector, or many B2B products.

### 2.3 Daangn SEED

**Essence:** short Do/Don't pairs plus the best **component-level** copy rules, published as LLM-readable text.

| Area | Rule [S] |
|---|---|
| Familiar words | Avoid technical and Sino-Korean wording; no raw server errors |
| Honorifics | Minimum `-시-`. Read name-calling lines aloud |
| Numbers | Arabic numerals |
| Abbreviations | Use the official feature name even if users shorten it |
| Function names | Say what happened between people, not which feature fired |
| User action | Prefer the user's act over system words such as 처리 or 완료 |
| Voice | Active by default, **but a good sentence outranks the guide**; 이중피동 is wrong |
| Gravity | Automated message + user must be careful → `-니다` for weight |
| Spacing | Fixed status or feature **label** is closed up; the same words in a **sentence** follow normal spacing |
| Period | Statements and commands take one. Not main titles, text of 20pt or more, buttons, menus, labels |
| Buttons with 네/아니요 | Comma after the interjection |

| Component | Copy rule [S] |
|---|---|
| Action Button | Verb-based, user's viewpoint, predictable; same action = same word |
| Snackbar | Result first, no double negatives. One sentence: no period. Two or more: period on all. At most one action, 1–2 words, specific. 4 s default |
| Field | Label: noun, no period, one line (two at most). Error replaces helper text and is phrased as an instruction |
| Callout / Page Banner | Title is a short category or status word. Body doesn't repeat it. Warnings and errors are not dismissible |
| Badge | About 2–3 words; truncates at 10 or more characters |
| Loading | <1 s: show nothing. 4–10 s: add information. >10 s: expected time. >1 min: background or cancel option |
| Result Section | Back = fix input, X = close layer, "go back" = safe place, retry = same operation |
| Form exit | Warn only if there are unsaved changes and no autosave |

**Weakness:**
- It breaks its own rules: the Writing page discourages "완료", yet a Snackbar *Do* example uses it. The Button page rejects "다음" as a label, then lists it as a self-explanatory one. So neither word can be a hard ban. [I]
- Dialog copy guidance is delegated to a private Notion page.
- Some lines are neighborhood-brand specific and should not leak into a generic skill.

### 2.4 Woowahan: 제민희

**Essence:** how to turn a human guide into something an LLM applies consistently.

- They measured first: **47.3%** of review requests were guide-consistency checks or clarity edits. They scoped the tool to that. [S]
- A rule engine (spell checker + Khaiii morphological analyzer) was abandoned: brand terms and contextual usage didn't fit, and rules changed constantly. [S]
- The goal then moved from *guaranteed* to *highly probable* consistency. The guide sits directly in the prompt with no vector DB, which was enough for their proof of concept. [S]
- **Guides must be translated for AI.** "Image + footnote" became text stating where a rule applies, the trigger, the action, and allowed forms. [S]
- Fixed order: parse → check required information → find position → check guide → check concision → propose → cite reason. [S]
- Subjective "sounds more natural to me" reasons are blocked. Reasons must cite a guide or past case. Out-of-guide questions go to a named human. [S]
- If the UI position is missing, the bot **asks back**. It also maps everyday words (제목) to system terms (타이틀). [S]

**Weakness:** no published accuracy, acceptance rate, or before/after quality data. For `ssok`, asking back should be the *last* resort, because an agent in a repo can read the component itself. [I]

### 2.5 GeekNews → Maily #11 and #21

**Essence:** the closest precedent to `ssok`: a Claude Code skill with Markdown knowledge.

- **5-level tone spectrum** by situation: welcome → helpful → neutral UI → factual transaction → restrained warning. "Use level 4" was more stable than "be kind". [S]
- **Folders by kind of knowledge:** persona, rules, cases, sessions, user guide. Cases carry at least three tags (component, fix type, domain). The bot reads the index, then only matching cases. [S]
- **Before / during / after:** find rules and similar cases → cite the reason → ask about related pieces, such as the popup's other button. [S]
- **Promotion:** a pattern seen three or more times is considered for rule status. Unreviewed cases once polluted results, so outside submissions now go to a **pending** list. [S]
- **Figma:** duplicate, mark as TOBE, edit only the copy, color changed text. In code, the equivalent is a reviewable diff. [S/I]
- **Skill over subagent**, because copy work is a conversation. [S]

What #21 adds after months of use [S]:
- A **manifest** owns *when to read what*, with priorities. Each doc's first line only says *what is inside*.
- Replace feelings with conditions or numbers. Where numbers don't work, add one O/X pair.
- Rules with exceptions become **decision trees**. A flat "close up service labels" rule made the bot close up everything. Their tree: glossary term? → modifier ending in ㄹ/ㄴ/는? → noun+noun of four letters or fewer? → otherwise space.
- Evaluate with *bot answer / human-approved answer / why / rule ID*. Known ID = improve the doc. No ID = candidate for a new rule.

**Weakness:** the 50% saving is a headline with no measurement method, and 70% is explicitly a feeling. GeekNews repeats 70% without that caveat. The author still reports weak voice and tone results after the rewrite.

### 2.6 Brunch: AI-tell removal vs reader-focused rewriting

**Setup** [S]: 22 pairs of AI-written titles and key sentences plus the author's edits; Claude Sonnet; character similarity to those edits. Unedited baseline 0.821.

| Condition | Change |
|---|---|
| Model only | −0.007 |
| Author's own style rules | −0.006 |
| humanize-korean (author's shortened version, based on im-not-ai) | 0, all 22 unchanged |
| stop-slop-ko | 0, all 22 unchanged |
| slop-rewrite, report-style rules | −0.013, two subtitles changed |

**What it shows:** sentence-visible faults (translationese, double passive, repeated endings) are fixable by rules. The author's edits were different: name the reader as subject, state the metric behind a ranking, use the reader's term, shrink promises to what is deliverable. All need context.

**Useful split** [S]: let a machine *flag* countable things (mixed 합니다/해요, repeated endings, verbless noun chains, unsupported rankings, long lists) and let someone with context *decide*.

**Limits:** n = 22, one author, business documents rather than UI, similarity measures taste and not quality. The suggested three-line context prompt was **not tested**. Cite this as motivation, not proof.

### 2.7 Extra guides

**Microsoft Korean guide: best source for engineering details** [S]
- Unknown value + particle: use the dual forms `은(는)`, `이(가)`, `을(를)`, `과(와)`, `(으)로`.
- **Numbered placeholders may be reordered. Unnumbered ones (`%s … %s`) may not.** Restructure the sentence instead.
- Work out what will replace a placeholder. Add the right counter after numbers (개, 일, 자).
- Drop pronouns unless meaning needs them; `들` is usually unnecessary.
- Possession becomes existence ("has a problem" → "문제가 있다"). `수행/실행/제공` on top of an action noun is padding.
- `~하는 동안` for errors during an operation. Distinguish "in progress" from "title" for English *-ing*.
- Use `-세요` over `-십시오`, except in EULA and legal text.

Weakness: overall tone is desktop-software formal (`-하시겠습니까`) and stiffer than current Korean consumer apps. One of its "good" examples renders "more than one" as `한 개 이상`, which means "one or more". Even official guides need meaning checks.

**KRDS error pattern: public sector and accessibility** [S]
- State which error occurred and where, give the fix, use a **polite** style to reassure.
- Move focus to the field in error and **keep what the user typed**.

Weakness: it says "polite" without defining endings. Little on wording overall.

## 3. Where the guides disagree, and what `ssok` should do

| ID | Conflict | `ssok` default [I] |
|---|---|---|
| C1 | 해요체 everywhere (Apps-in-Toss) vs `-니다` for cautions (Daangn) vs polite public tone (KRDS) | Detect the project's dominant register. Unclear consumer app → 해요체. Never convert legal copy |
| C2 | `닫기` on the left of dialogs (Toss) vs `취소` in data-entry dialog footers (SEED) | Follow the handler. Only dismisses → `닫기`. Discards input → name it (`작성 취소`). If the dialog itself is *about* cancelling something, never use bare `취소` |
| C3 | Active voice vs expiry, consequence, reassurance exceptions | Decide by actor (section 4.2) |
| C4 | Positive phrasing vs clear refusal | Positive only if the restriction stays explicit |
| C5 | "완료" and "다음" discouraged vs used | Flag `~ 처리가 완료되었습니다` padding, not the bare words. `다음` is fine in a multi-step flow |
| C6 | Toast period: absent for one sentence (SEED) vs present in Apps-in-Toss images | Keep the project's majority pattern |
| C7 | Standard spacing vs closed-up labels (`예약중`) | Standard spacing unless the glossary fixes a label |
| C8 | Dual particles (Microsoft) vs natural speech | Runtime helper → rewrite → dual form, in that order |
| C9 | Arabic numerals (SEED) vs idioms (Woowahan allows 만원 without 1 in marketing copy) | Numerals for quantities. Leave idioms and brand lines alone |

## 4. Merged rule set for `ssok`

Tiers: **A** = flag mechanically, propose directly. **B** = needs UI context. **C** = report only.

### 4.1 Rules

| ID | Tier | Rule | Basis |
|---|---|---|---|
| R01 | A | Remove action-noun padding: `~의 삭제가 완료`, `~을 수행/진행/실행` | SEED, MS |
| R02 | A | Fix double passives: `보여지다`, `되어지다`, `잊혀지다` | SEED |
| R03 | A | Ability phrasing: `~이 가능합니다` → `~할 수 있어요/있습니다` | SEED, Toss |
| R04 | A | Drop translated pronouns: `당신`, `귀하의`, `그것`, `이것은` | MS |
| R05 | A | Cut empty adverbs: `성공적으로`, `원활하게`, `효과적으로`. Exception: they carry real contrast | Toss (weeds). The word list is mine |
| R06 | A | Cut excess courtesy: `~해주시길 바랍니다`, `~하실 수 있습니다` | Apps-in-Toss, SEED |
| R07 | A | One register per surface. Noun-form buttons and labels don't count as a mix | Apps-in-Toss, Brunch |
| R08 | A | No double negatives | SEED |
| R09 | A | Punctuation by component, matching the project majority | SEED |
| R10 | A | Unsafe particle right after a variable | MS |
| R11 | B | Break up `명사+명사+명사`; add a particle or verb | Apps-in-Toss |
| R12 | B | CTA names the action or next screen, not the benefit | Toss, Apps-in-Toss, SEED |
| R13 | B | Error = what happened + why (if known) + next step | Toss, KRDS, SEED |
| R14 | B | Description must add something the title doesn't say | Toss, SEED |
| R15 | B | Passive → active only when the actor is the user | Apps-in-Toss, plus my actor test |
| R16 | B | Negative → positive only if no restriction is hidden | Apps-in-Toss |
| R17 | B | Same action, same word across label, title, button, and toast | SEED, Toss |
| R18 | B | Use user terms for internal ones (session, parameter, entity), except for developers | Toss, MS |
| R19 | B | No guilt or fear on exit and decline paths | Toss, Apps-in-Toss |
| R20 | C | Error could be prevented by hiding or disabling the option | Toss |
| R21 | C | Wrong component: long instructions in a toast | Toss, SEED |
| R22 | C | Fix requires a call, link, or retry but no button exists | Toss |
| R23 | C | No way to decline or exit | Apps-in-Toss |

### 4.2 Decision trees to ship

**Voice (R15)**
1. Did the user's tap directly cause this and has it succeeded? → active past (`저장했어요`).
2. Did time, policy, payment failure, an admin, or another system cause it? → keep the passive or intransitive, and give the cause if known.
3. Is it a reassurance about what will *not* happen? → keep the clear negative.
4. Can't tell? → keep the voice and mark `actor unknown`.

Failure this prevents [X]: a card fails, the plan ends, and `구독이 해지됐어요` gets "fixed" to `구독을 해지했어요`. Now the app says the user cancelled.

**Negative (R16)**
1. Policy, safety, legal, or irreversible? → keep the negative and add the reason if known.
2. Is there an action that unlocks it? → lead with the action, keep the condition.
3. Only part is blocked? → name exactly which part.

**Particle after a variable (R10)**
1. Does the project already have a particle helper? → use it.
2. Is the value always followed by a known noun? → attach the particle to that noun: `'{name}' 파일을`.
3. Can a line break, colon, or `님` remove the need? → restructure.
4. Otherwise → dual form, `{name}을(를)`.
- `(으)로` has its own trap: a final ㄹ takes `로`, like a vowel. Values ending in digits, Latin letters, or symbols depend on pronunciation, so a last-character check is not enough.
- Never add a library just for this. Suggest it. (`es-hangul` belongs to another cluster; confirm its API there.)

**Courtesy (R06)**
1. Remove `-시-`. Does it still sound natural aloud? → done.
2. Sounds blunt? → make the information the subject.
3. Asking a favor or guessing the user's situation? → `-시-` may stay.

## 5. UI component cheat sheet

| Component | Shape | Check in code |
|---|---|---|
| Button / CTA | Verb or `-하기`, no period, one concept | `onClick`, route, form submit |
| Destructive dialog | Title: the question. Body: what is lost and whether it can be undone. Button: the actual verb | Is delete soft or hard? What else is removed? |
| Error, inline | Instruction for the fix | The validation rule: length, format, limit |
| Error, toast or dialog | Situation + reason + next step | Catch branch, error code, retry handler |
| Auth error | Stay vague about which credential failed | Never add detail |
| Empty state | First use / no search result / filtered out / no permission are four messages | Which condition renders it |
| Toast | Result in one sentence. Optional specific action (`되돌리기`) | Is undo really implemented? |
| Loading | Nothing under 1 s. Explain when long | Never invent a duration |
| Label / helper / placeholder | Noun label. Helper gives format. Placeholder is not the only label | Is there also `aria-label`? |
| Permission | What the user gets, then the request. Declining stays possible | OS-level strings (`Info.plist`) follow platform rules |
| Badge / status | Short noun or fixed glossary form | Enum or key: display text only |
| Push | Level by situation. Fact first, no false urgency | Marketing vs transactional |

## 6. Tone, register, domain

Two separate settings: **register** (endings, fixed per product) and **tone level** (varies by moment). [I, combining Toss voice/tone and the Maily spectrum]

| Level | Moment | Effect on copy |
|---|---|---|
| 1 | First use, milestone | Warmth allowed, at most one exclamation mark |
| 2 | Help, onboarding steps | Explain, one idea per sentence |
| 3 | Labels, settings, status | Shortest neutral form |
| 4 | Payments, account changes | Facts, numbers, dates. No jokes |
| 5 | Risk, security, loss, legal notice | Restrained. Restriction stated plainly. `-니다` allowed if the project mixes registers this way |

| Profile | Default register | Notes |
|---|---|---|
| Consumer app | 해요체 | Minimal `-시-` |
| B2B / admin | Follow existing, often 합니다체 | Keep trade terms the users know |
| Developer tool | Follow existing | Keep API, token, and commit. Explain the error, keep the code |
| Public sector | Polite 합니다체 or `-세요` | Accessibility text matters more |
| Legal / consent | **Do not edit** | Report only |

Register research exists (for example a [fintech 하십시오체 vs 해요체 study](https://koreascience.kr/article/JAKO202322957621664.pdf), which I found in search and did **not** read), so avoid claiming 해요체 always performs better.

## 7. Glossary

Minimum useful file, following Maily's advice to start with about 10 banned and 10 preferred terms:

```yaml
register: haeyo          # haeyo | hamnida
terms:
  - use: 워크스페이스
    avoid: [작업공간, 작업 공간]
    note: 제품 고유 명칭
  - use: 삭제
    avoid: [제거]
    when: 데이터가 사라질 때
labels:
  - 결제대기            # status label, closed up on purpose
keep: [API, Webhook]
frozen: ["legal/**", "terms.*"]
```

- Priority: project glossary → repo style guide → majority usage in the repo → `ssok` defaults. [I]
- `when` matters: `삭제` and `제거` can be different operations. Without it the skill flattens a real distinction.
- `ssok` may *propose* terms found repeatedly but must not write them as approved. This is the pending-list lesson.
- Loanword or Korean word? Use what users already see in the product. Purism is not a goal.

## 8. AI tells: how well the guides cover them

| Pattern | Covered by | Safe to auto-propose? |
|---|---|---|
| 이중피동 | SEED, Brunch | Yes |
| 명사화 (`~의 삭제`) | MS, Apps-in-Toss | Yes in sentences. **Not** in titles, menus, buttons |
| `~이 가능합니다` | SEED, Toss | Yes |
| `당신`, `그것` | MS | Yes, unless brand copy |
| 과잉 경어 | Apps-in-Toss, SEED | Yes, with the favor exception |
| 기계적 부사 | Only as general "weeds" | Yes, after the contrast check |
| 수동태 | Apps-in-Toss | Only with a known actor |
| `~에 대한`, `~을 통해`, `~로 인해` | MS, Toss | Suggest. Often correct in formal copy |
| Repeated endings | Brunch | Flag in paragraphs only. Uniform endings across UI strings are *consistency*, not an AI tell |
| Invented benefit, hype | Toss (respect), Brunch (promise size) | Flag. Don't invent a replacement claim |

The last two rows show why a prose "humanizer" cannot be reused as is for UI. [I]

## 9. Workflow and guardrails

**Workflow** [I, synthesized]
1. **Scope.** Named files or the current diff. Never the whole repo by surprise.
2. **Profile.** Find the glossary, count endings, note punctuation habits. Print it in two lines.
3. **Collect** strings with key, component, neighbors, and handler. Open the usage site for i18n keys.
4. **Classify:** component, tone level, actor, frozen or not.
5. **Flag** tier A, then judge tier B with context. Leave good copy alone and report how many were left.
6. **Propose** as a table: location, before, after, rule ID, one-line reason, confidence.
7. **Approve** by item, group, or all. If the user already asked for fixes, apply high-confidence items and hold the rest.
8. **Apply** by exact location, never by global replace. The same Korean text can serve two meanings.
9. **Verify:** token check, parse, project tests or lint. Snapshot tests may need updating: report it, don't hide it.
10. **Report** tier C separately, plus glossary suggestions.

**Ask only when** the answer changes the meaning and the code can't tell. One batched question, not one per string.

**Hard guardrails**
- Same multiset of `{name}`, `{{count}}`, `%s`, `%1$s`, `${x}`, ICU branches, and tags before and after. Unnumbered `%s` also keeps its **order**.
- ICU: edit text inside branches only. Never touch selectors such as `other`.
- Numbers, units, dates, amounts, limits, and proper nouns stay the same.
- Never edit keys, enum values, analytics names, test IDs, or strings compared in code (`if (status === '완료')`).
- Never add a cause, remedy, duration, undo, or support channel that the code or user hasn't confirmed.
- Freeze legal, consent, medical, and financial disclosure text.
- Keep `aria-label` and visible text in step.
- Check length: badges, tabs, and two-button rows clip first.

Only Microsoft's guide addresses placeholders. None of these guides covers keys, tags, or ICU, so most of this list is my engineering judgment.

## 10. Original before/after examples [X]

All written for this report. The condition column is part of the example: without it the rewrite would be a guess.

| # | Before | After | Condition | Rule |
|---|---|---|---|---|
| 1 | 프로필 이미지의 변경이 성공적으로 완료되었습니다. | 프로필 사진을 바꿨어요 | User-triggered toast, 해요체 | R01 R05 R15 |
| 2 | 해당 파일은 업로드가 불가능합니다. | 20MB 이하 파일만 올릴 수 있어요 | Code shows a 20MB limit on this branch | R03 R13 R16 |
| 3 | 표시할 데이터가 존재하지 않습니다. | 아직 등록한 일정이 없어요 | First-use empty state of a calendar | R13 R18 |
| 4 | (same string) | 조건에 맞는 일정이 없어요 | Filter active: different message | R13 |
| 5 | 정말로 이 보드를 삭제하시겠습니까? 이 작업은 취소할 수 없습니다. | 보드를 삭제할까요? / 안에 있는 카드도 함께 삭제되고, 되돌릴 수 없어요. | Hard delete that also removes cards, confirmed in code | R06 R13 |
| 6 | [확인] on that dialog | [삭제하기] | Handler deletes | R12 R17 |
| 7 | 당신의 이용권은 {date}에 만료될 예정입니다. | 이용권이 {date}에 만료돼요 | Expiry: passive stays | R04 R15 |
| 8 | {fileName}을 삭제했어요 | '{fileName}' 파일을 삭제했어요 | No particle helper; value is always a file name | R10 |
| 9 | 입력값이 유효하지 않습니다. | 숫자 6자리를 입력해주세요 | Validator is `/^\d{6}$/` | R13 |
| 10 | API 키의 생성이 가능합니다. | API 키를 생성할 수 있습니다. | Developer console in 합니다체: register kept | R01 R03 |
| 11 | 지금 나가면 특별한 혜택을 영영 놓치게 됩니다! | 쿠폰 등록을 그만할까요? / {date}까지 다시 등록할 수 있어요. | Exit dialog in a coupon form; the deadline exists in data | R19 |

**Leave-alone controls.** These matter as much as the fixes:

| Copy | Why it stays |
|---|---|
| 결제에 실패해 구독이 해지됐어요 | System caused it. Active voice would blame the user |
| 이메일 또는 비밀번호가 맞지 않아요 | Vague for security |
| 이 기기에서는 사용할 수 없어요 | Real restriction. Add a remedy only if one exists |
| 회원 탈퇴 (menu) | A noun label is fine |
| 개인정보 수집 및 이용에 동의합니다. | Consent text is frozen |

## 11. Gaps across the whole cluster

- **Particles and dynamic values:** only Microsoft, and only the clumsy dual form.
- **Dates, times, currency, units:** thin. SEED covers numerals; Woowahan mentions such rules but publishes one example.
- **Accessibility text:** almost no wording advice.
- **B2B and developer tools:** nearly absent. Guides skew to consumer finance and marketplaces.
- **i18n, code safety, multi-platform strings:** absent.
- **Evidence:** no source publishes a controlled UI-copy evaluation. The Brunch test is the only one with numbers and it isn't about UI.
- **Public examples are thin** in number, and the strongest are inside images.

## 12. Recommendations for `ssok`

1. **Position it as context-aware UI copy repair**, not a humanizer and not a "Toss style" converter. Offer 해요체 consumer as one profile.
2. **Keep `SKILL.md` short:** workflow, guardrails, and a routing table saying when to open each reference. Put the five hard rules at the top, since long documents lose the middle.
3. **Split references by need:** `rules.md` (IDs, conditions, exceptions), `components.md`, `register.md`, `josa-format.md`, `glossary.md`. First line of each says only what is inside.
4. **Give every rule the same shape:** trigger → check → action → exception → one O/X pair. No line that only says "be natural".
5. **Lead with the three trees that prevent harm:** actor, negative, particle. They address the riskiest automatic edits. Apps-in-Toss lists exceptions and Microsoft gives dual particles, but no reviewed guide turns them into a decision procedure.
6. **Ship a small token checker.** Comparing placeholders, tags, and numbers before and after is deterministic, so don't leave it to the model. Style linting can stay advisory.
7. **Three result types:** `fix`, `leave`, `needs you`. Add a separate "UI issue, not copy" list for R20–R23.
8. **Show evidence for facts.** When a rewrite adds a limit or cause, cite the file and line it came from.
9. **Grow by cases, with a gate.** Repeated decisions become *suggested* glossary or rule entries that the user approves.
10. **Test before claiming quality.** Build a set with bad strings, good strings that must not change, and context traps (same text, different handler). Track: meaning changes (target 0), broken tokens (target 0), needless edits, accepted suggestions, each against a no-skill baseline. Brunch reports that a competing skill's own blind comparison was a 5–5 tie with the bare model, so the baseline matters.
11. **Attribution:** add an "Inspired by" list with links. State that rules and examples are independently written and that the project is not affiliated with Toss, Daangn, Woowahan, Microsoft, or MOIS.

### Do not carry over
- Source sentences, brand examples, screenshots, or the English principle names as if they were `ssok`'s own.
- Universal 해요체, a blanket ban on `완료`, `확인`, or `취소`, or blanket passive → active conversion.
- The 50% and 70% figures as facts.
