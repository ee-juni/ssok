import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

const help = `사용법
  node check.mjs [--json] <경로...>
  node check.mjs [--json] --compare <원본> <수정본>
  node check.mjs --help

검사
  UTF-8 파일을 읽습니다. JSON은 문자열 값을, .txt와 확장자가 없는 파일은 문구를 검사합니다.
  .js/.mjs/.cjs/.ts/.mts/.cts/.jsx/.tsx/.vue/.svelte/.html/.md/.yml/.yaml/
  .strings/.xml/.kt/.kts/.swift에서는 줄 번호를 유지하며 원문을 검사합니다.
  일반적인 한 줄·블록·HTML·YAML 주석을 가립니다. 소스, YAML, Markdown의 전체
  문법과 중첩 주석, 언어별 특수 리터럴을 해석하지 않으므로 사용처에서 재확인하세요.
  디렉터리를 순회할 때 이름이 점으로 시작하거나 node_modules인 하위 항목을 건너뜁니다.
  직접 지정한 경로와 --compare 파일에는 이 이름 조건을 적용하지 않습니다.
  순회 중 심볼릭 링크, 미지원 형식, 바이너리(NUL 또는 잘못된 UTF-8)도 건너뜁니다.
조사
  변수 뒤 조사는 값의 끝소리로 판정합니다. JS 계열 소스에서는 같은 파일의 선언(문자열,
  템플릿, 삼항식, 객체 표, 반환식)에서 끝 글자를 찾고, 괄호 뒤 조사는 괄호 앞말로 봅니다.
  모두 맞으면 보고하지 않고, 모두 틀리면 wrong-josa, 알 수 없거나 섞이면 fixed-josa로
  보고합니다. 다른 파일의 값과 매개변수는 알 수 없는 값입니다.
  ₩ 금액은 '원'으로 읽고, 바로 뒤에 조사가 붙으면 currency-josa로 참고 표시합니다.
실패 문구
  같은 문자열에 다음 행동이나 보존된 상태가 없으면 dead-end-failure로 참고 표시합니다.
  제목과 본문이 다른 문자열이면 따로 보므로 화면에서 함께 확인하세요.
비교: 일반 텍스트 두 파일은 파일 단위, JSON 두 파일은 JSON Pointer 위치별로 비교합니다.
      키·자료형, 변수, ICU 분기와 #, 태그의 속성·짝과 중첩, 일반 Markdown 링크·강조,
      인라인 코드, 줄바꿈·이스케이프를 확인합니다. 변수 중복 개수는 보존해야 합니다.
      이름·번호가 있는 변수와 태그 형제의 순서는 바꿀 수 있습니다.
      번호 없는 printf 인수는 종류의 순서를 확인합니다. 같은 형식끼리 바뀐 의미는
      호출부에서 확인하세요. 배열 순서는 키로 취급합니다.
      JSX 원본은 추출한 문구를 비교하세요. 전체 JSX/Markdown 문법 검사는 지원하지 않습니다.
입력과 출력
  빈 텍스트·빈 디렉터리는 발견 항목이 없습니다. 빈 JSON은 형식 오류입니다.
  명시한 경로를 읽지 못하거나 건너뛸 때는 입력 오류를 출력합니다.
  --json은 { findings, errors, scanned, skipped } 객체 하나를 출력합니다.
  발견 이유는 message에, 위치는 JSON Pointer 또는 1부터 시작하는 줄 번호에 담깁니다.
  기본 출력에서는 검사 및 건너뜀 파일 수를 stderr로 알립니다.
종료 코드
  0 검토 후보와 비교 차이가 없음. 참고(info)만 있어도 0입니다.
  1 검토 후보(review) 또는 비교 차이(difference)가 있음.
  2 입력 오류. 오류와 발견 항목이 함께 있으면 2입니다.`;

const sourceExt = /^\.(?:[cm]?js|jsx|[cm]?ts|tsx|vue|svelte|html|md|ya?ml|strings|xml|kts?|swift)$/;
const codeExt = /^\.(?:[cm]?js|jsx|[cm]?ts|tsx|vue|svelte|strings|kts?|swift)$/;
const markupExt = /^\.(?:vue|svelte|html|md|xml)$/;
const utf8 = new TextDecoder('utf-8', { fatal: true });
const result = { findings: [], errors: [], scanned: [], skipped: [] };
const korean = /[가-힣]/u;
const voidTag = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;

const placeholder = /\{\{\s*-?\s*[\w$.\-]+(?:\s*,[^{}]+)?\s*\}\}|\{\s*[\w$.\-]+\s*\}|%(?:(?:\d+\$|\[\d+\]|\([\w.]+\)))?[-+0 #]*(?:\d+|\*)?(?:\.(?:\d+|\*))?(?:ll|[hljztL])?[@diouxXfFeEgGaAcspv]|\$\d+/uy;
const icuHeader = /\{\s*([\w.\-]+)\s*,\s*(plural|selectordinal|select)\s*,\s*(?:offset\s*:\s*(\d+)\s*)?/uy;
const icuBranch = /\s*(=\d+|[\w.\-]+)\s*\{/uy;
const markup = /<(?:(\/?)([A-Za-z0-9][\w.:-]*)(?=[\s/>])(?:[^<>"']|"[^"]*"|'[^']*')*|\/?)>/uy;
const autolink = /<(?:https?:\/\/[^\s<>]+|[^\s<>@]+@[^\s<>@]+)>/uy;
const plainTokens = /\{\s*[\w.\-]+\s*,\s*(?:number|date|time|spellout|ordinal|duration)\s*(?:,[^{}]*)?\}|%%|https?:\/\/[^\s<>()"']+|&(?:\w+|#\d+|#x[\da-fA-F]+);|\\(?:[nrt]|[^\p{L}\p{N}\s])|\r?\n/uy;
const markdownStart = /(!?)(?:\[(?:[^\[\]\\]|\\.|\[[^\[\]]*\])*\])(?=[(\[])/uy;
const markdownEnd = /\((?:[^()\\]|\\.|\((?:[^()\\]|\\.)*\))*\)/uy;
const markdownReference = /\[[^\[\]\n]*\]/uy;
const decoration = /(`+)([^\n]+?)\1(?!`)|(\*{1,3}|_{1,3}|~~)(?=\S)(.+?\S|\S)\3(?![\*_~])/uy;
const barePrintf = /^%(?!%|\d+\$|\[\d+\]|\()/;

function at(pattern, source, index) {
  pattern.lastIndex = index;
  return pattern.exec(source);
}

const codeQuote = /"(?:\\[\s\S]|[^"\\\r\n])*"|'(?:\\[\s\S]|[^'\\\r\n])*'/uy;
const codeComment = /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)/uy;
const regexLiteral = /\/(?![/*])(?:\\[^\r\n]|\[(?:\\[^\r\n]|[^\]\\\r\n])*\]|[^[/\\\r\n])+\/[a-z]*/uy;

function regexAt(source, index) {
  const before = source.slice(source.lastIndexOf('\n', index - 1) + 1, index);
  return /(?:^|[=(:,;!?&|+*\[{}]|\b(?:case|return|throw))\s*$/u.test(before) && at(regexLiteral, source, index);
}

function templateEnd(source, start) {
  for (let index = start + 1; index < source.length; index++) {
    if (source[index] === '\\') index++;
    else if (source[index] === '`') return index + 1;
    else if (source.startsWith('${', index)) {
      const end = interpolationEnd(source, index);
      if (end < 0) return -1;
      index = end - 1;
    }
  }
  return -1;
}

function interpolationEnd(source, start) {
  let depth = 1;
  for (let index = start + 2; index < source.length; index++) {
    const char = source[index];
    if (char === '{') depth++;
    else if (char === '}' && --depth === 0) return index + 1;
    else if (char === '`') {
      const end = templateEnd(source, index);
      if (end < 0) return -1;
      index = end - 1;
    } else if (char === '"' || char === "'") {
      const quote = at(codeQuote, source, index);
      if (!quote) return -1;
      index += quote[0].length - 1;
    } else if (char === '/') {
      const token = at(codeComment, source, index) || regexAt(source, index);
      if (token) index += token[0].length - 1;
    }
  }
  return -1;
}

function placeholderAt(source, index) {
  if (source.startsWith('${', index)) {
    const end = interpolationEnd(source, index);
    return end < 0 ? null : source.slice(index, end);
  }
  return at(placeholder, source, index)?.[0];
}

function readMessage(source) {
  function scope(start, inBranch = false, pound = false) {
    const tokens = [];
    const positional = [];
    const reviews = [];
    const tags = [{ name: '', children: [] }];
    let visible = '';
    let valid = true;
    let index = start;

    while (index < source.length) {
      if (inBranch && source[index] === '}') break;

      const head = at(icuHeader, source, index);
      if (head) {
        const branches = [];
        const selectors = new Set();
        let cursor = icuHeader.lastIndex;
        let branch;
        while ((branch = at(icuBranch, source, cursor))) {
          const [ , selector] = branch;
          const body = scope(icuBranch.lastIndex, true, head[2] !== 'select' || pound);
          branches.push([selector, body.signature]);
          reviews.push(...body.reviews);
          valid &&= body.valid && !selectors.has(selector);
          selectors.add(selector);
          cursor = body.end + 1;
        }
        cursor += /^\s*/u.exec(source.slice(cursor))[0].length;
        const closed = source[cursor] === '}';
        valid &&= closed && selectors.has('other');
        tokens.push(['icu', head[1], head[2], head[3] ?? '0', branches.map(branch => JSON.stringify(branch)).sort()]);
        index = cursor + Number(closed);
        visible += '\n';
        continue;
      }

      const token = placeholderAt(source, index);
      if (token) {
        (barePrintf.test(token) ? positional : tokens).push(token);
        visible += token;
        index += token.length;
        continue;
      }

      const auto = at(autolink, source, index);
      if (auto) {
        tokens.push(auto[0]);
        index += auto[0].length;
        visible += ' ';
        continue;
      }

      const tag = at(markup, source, index);
      if (tag) {
        const [raw, slash, name = ''] = tag;
        const closing = slash === '/' || raw === '</>';
        if (closing) {
          if (tags.length === 1 || tags.at(-1).name !== name) valid = false;
          else {
            const opened = tags.pop();
            tags.at(-1).children.push(JSON.stringify([opened.raw, opened.children.sort(), raw]));
          }
        } else if (raw.endsWith('/>') || voidTag.test(name.toLowerCase())) {
          tags.at(-1).children.push(raw);
        } else {
          tags.push({ name, raw, children: [] });
        }
        visible += closing ? raw : ' ';
        index += raw.length;
        continue;
      }

      const link = at(markdownStart, source, index);
      const targetStart = link && index + link[0].length;
      const target = link && (at(markdownEnd, source, targetStart) || at(markdownReference, source, targetStart));
      if (target) {
        const label = link[0].slice(link[1].length + 1, -1);
        const contents = readMessage(label);
        tokens.push(['link', link[1], target[0] === '[]' ? `[${label}]` : target[0], contents.signature]);
        positional.push(...contents.positional);
        reviews.push(...contents.reviews);
        valid &&= contents.valid;
        index += link[0].length + target[0].length;
        continue;
      }

      const marked = at(decoration, source, index);
      if (marked) {
        if (marked[1]) tokens.push(['code', marked[0]]);
        else {
          const contents = readMessage(marked[4]);
          tokens.push(['emphasis', marked[3], contents.signature]);
          positional.push(...contents.positional);
          reviews.push(...contents.reviews);
          valid &&= contents.valid;
        }
        index += marked[0].length;
        continue;
      }

      const literal = at(plainTokens, source, index);
      if (literal) {
        tokens.push(literal[0]);
        visible += literal[0].includes('\n') ? '\n' : ' ';
        index += literal[0].length;
        continue;
      }

      if (inBranch && source[index] === "'" && /['{}#]/u.test(source[index + 1] ?? '')) {
        const quoted = /^'(?:'|[{}#](?:''|[^'])*')/u.exec(source.slice(index));
        if (quoted) {
          tokens.push(['icu-quote', quoted[0]]);
          visible += ' ';
          index += quoted[0].length;
          continue;
        }
      }
      if (pound && source[index] === '#') tokens.push('#');
      visible += source[index++];
    }

    reviews.push(visible);
    valid &&= tags.length === 1 && (!inBranch || source[index] === '}');
    const signature = JSON.stringify([tokens.map(value => JSON.stringify(value)).sort(), positional, tags[0].children.sort()]);
    return { end: index, signature, positional, reviews, valid };
  }

  return scope(0);
}

const josaEnd = String.raw`(?=$|[^\p{L}\p{N}_(/])`;
const josaClose = String.raw`(?:</[\w.:-]+\s*>|</>|["'”’」』)\]])*`;
const josaForms = '으로부터|으로|이에요|예요|로|은|는|이|가|을|를|과|와';
const josa = new RegExp(`${josaClose}(${josaForms})${josaEnd}`, 'uy');
// 단위 뒤 조사는 틀린 때만 보고한다. '번가', '초과', '차이'는 조사가 아니라 낱말로 읽힌다.
const unitJosa = new RegExp(String.raw`(?!번가|초과|차이)(?:개월|시간|분기|단계|페이지|명|개|건|원|년|월|일|시|분|초|주|회|번|차|장|권|대|곳|층|호|점|위|팀|배|쪽|살|세|님|씨)${josaClose}(${josaForms})${josaEnd}`, 'uy');
const innerJosa = new RegExp(String.raw`[^()\n"'<>{}$\x60]*\)${josaClose}(${josaForms})${josaEnd}`, 'uy');
const wonJosa = new RegExp(String.raw`[₩￦]\s?\d(?:[\d,.]*\d)?(${josaForms})${josaEnd}`, 'gu');
const josaPairs = [['은', '는'], ['이', '가'], ['을', '를'], ['과', '와'], ['이에요', '예요'], ['으로', '로'], ['으로부터', '로부터']];
const currency = '₩';

function fittingJosa(char, particle) {
  const final = ((char === currency ? '원' : char).charCodeAt(0) - 0xac00) % 28;
  const [closed, open] = josaPairs.find(pair => pair.includes(particle));
  return final === 0 || (final === 8 && open.startsWith('로')) ? open : closed;
}

// text의 stop 바로 앞에서 소리 나는 끝 글자를 모은다. 하나라도 알 수 없으면 null이다.
function endingsBefore(text, stop, slotEnds, resolveSlot) {
  let cursor = stop;
  while (cursor > 0) {
    const near = text.slice(Math.max(0, cursor - 300), cursor);
    const closers = /(?:<\/[\w.:-]*\s*>|["'”’」』])+$/u.exec(near);
    if (closers) {
      cursor -= closers[0].length;
      continue;
    }
    const slot = slotEnds.get(cursor);
    if (slot) {
      const before = text.slice(Math.max(0, slot.index - 300), slot.index);
      return /[₩￦]\s*(?:<\w[^<>]*>\s*)*$/u.test(before) ? [currency] : resolveSlot(slot);
    }
    const last = near.at(-1);
    if (/[가-힣]/u.test(last)) return [last];
    if (/[₩￦]\s?\d(?:[\d,.]*\d)?$/u.test(near)) return [currency];
    if (last !== ')' && last !== ']') return null;
    let depth = 0;
    let index = cursor;
    do {
      const inner = slotEnds.get(index);
      if (inner) {
        index = inner.index;
        continue;
      }
      const char = text[--index];
      if (char === undefined || char === '\n' || char === '`') return null;
      if (char === ')' || char === ']') depth++;
      else if (char === '(' || char === '[') depth--;
    } while (depth);
    cursor = index - Number(text[index - 1] === ' ');
  }
  return null;
}

function tokenEnd(source, index) {
  const char = source[index];
  if (char === '`') return Math.max(templateEnd(source, index), index);
  const token = char === '"' || char === "'" ? at(codeQuote, source, index)
    : char === '/' ? at(codeComment, source, index) || regexAt(source, index) : null;
  return token ? index + token[0].length : index;
}

function bracketEnd(source, start) {
  let depth = 0;
  for (let index = start; index < source.length; index++) {
    const end = tokenEnd(source, index);
    if (end > index) index = end - 1;
    else if ('([{'.includes(source[index])) depth++;
    else if (')]}'.includes(source[index]) && --depth === 0) return index + 1;
  }
  return -1;
}

function expressionEnd(source, start) {
  for (let index = start; index < source.length; index++) {
    const char = source[index];
    const end = '([{'.includes(char) ? bracketEnd(source, index) : tokenEnd(source, index);
    if (end < 0) return source.length;
    if (end > index) index = end - 1;
    else if (/[;,)\]}]/u.test(char)) return index;
    else if (char === '\n' && /[^\s=+\-*/%&|^?:<>!~.]\s*$/u.test(source.slice(Math.max(start, index - 300), index))
      && !/^\s*(?:$|[=+\-*/%&|^?:<>.([\x60])/u.test(source.slice(index, index + 300))) return index;
  }
  return source.length;
}

const identifier = String.raw`[\p{L}_$][\p{L}\p{N}_$]*`;
const operator = /=>|\?\?|\|\||&&|\?\.(?!\d)|[?:+\-*/%&|^<>=!~,;]/uy;
const nameStart = String.raw`(?<![\p{L}\p{N}_$.])`;
const paramList = String.raw`\(([^()]*(?:\([^()]*\)[^()]*)*)\)`;
const returnType = String.raw`\s*(?::[^=;{}()]*)?`;

// 중괄호 블록을 시작 위치 순서로 모은다. 템플릿 안의 ${...}에 있는 블록도 포함한다.
function blockRanges(source, start = 0, stop = source.length, parent = null, blocks = []) {
  let current = parent;
  for (let index = start; index < stop; index++) {
    const end = tokenEnd(source, index);
    if (end > index) {
      if (source[index] === '`') {
        for (let inner = index + 1; inner < end - 1; inner++) {
          if (source[inner] === '\\') inner++;
          else if (source.startsWith('${', inner)) {
            const close = interpolationEnd(source, inner);
            blockRanges(source, inner + 2, close - 1, current, blocks);
            inner = close - 1;
          }
        }
      }
      index = end - 1;
    } else if (source[index] === '{') {
      current = { start: index, end: stop, parent: current };
      blocks.push(current);
    } else if (source[index] === '}' && current !== parent) {
      current.end = index + 1;
      current = current.parent;
    }
  }
  return blocks;
}

// 소스를 실행하지 않고 같은 파일의 선언을 블록 범위에 맞춰 따라간다. 매개변수, 구조 분해,
// 가져온 값처럼 확인할 수 없는 이름은 null로 남긴다. 표현식은 [시작, 끝) 위치로 다룬다.
function createResolver(source) {
  const blocks = blockRanges(source);
  const bindings = new Map();
  const memo = new Map();
  let depth = 0;

  function bind(name, scope, value = null) {
    if (!bindings.has(name)) bindings.set(name, []);
    bindings.get(name).push({ start: scope.start, end: scope.end, value });
  }

  function hide(text, scope) {
    for (const [name] of text.replace(/=[^,}\]]*/gu, '').matchAll(new RegExp(identifier, 'gu'))) bind(name, scope);
  }

  function blockAt(position) {
    let low = 0;
    let high = blocks.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (blocks[mid].start < position) low = mid + 1;
      else high = mid;
    }
    let block = blocks[low - 1];
    while (block && block.end <= position) block = block.parent;
    return block ?? { start: 0, end: source.length };
  }

  const bodyEnd = start => {
    const end = source[start] === '{' ? bracketEnd(source, start) : expressionEnd(source, start);
    return end < 0 ? source.length : end;
  };

  function loopAt(position) {
    const head = /\bfor\s*(?:await\s*)?\(\s*$/u.exec(source.slice(Math.max(0, position - 50), position));
    if (!head) return null;
    const close = bracketEnd(source, position - head[0].length + head[0].indexOf('('));
    return close < 0 ? null : { start: position, end: bodyEnd(close + /^\s*/u.exec(source.slice(close, close + 300))[0].length) };
  }

  for (const match of source.matchAll(new RegExp(`(?:(${identifier})|${paramList}${returnType})\\s*=>\\s*`, 'gu'))) {
    hide(match[1] ?? match[2], { start: match.index, end: bodyEnd(match.index + match[0].length) });
  }
  for (const match of source.matchAll(new RegExp(`${nameStart}(${identifier})\\s*\\*?\\s*(${identifier})?\\s*${paramList}${returnType}\\{`, 'gu'))) {
    const [raw, word, , list] = match;
    if (/^(?:if|for|while|switch|with)$/u.test(match[2] ?? word)) continue;
    hide(list, { start: match.index, end: bodyEnd(match.index + raw.length - 1) });
  }
  for (const match of source.matchAll(new RegExp(`${nameStart}(async\\s+)?function\\s*(\\*?)\\s*(${identifier})\\s*(?=\\()`, 'gu'))) {
    const params = bracketEnd(source, match.index + match[0].length);
    const body = params < 0 ? -1 : source.indexOf('{', params);
    const end = body < 0 ? -1 : bracketEnd(source, body);
    bind(match[3], blockAt(match.index), match[1] || match[2] || end < 0 ? null : { body: [body, end] });
  }

  const declarator = new RegExp(`\\s*(${identifier})\\s*(?::[^=;,]*)?(=(?![=>])|(?=\\s*[;,\\n]))`, 'uy');
  const bareName = new RegExp(`\\s*(${identifier})`, 'uy');
  for (const match of source.matchAll(new RegExp(`${nameStart}(const|let|var)(?=[\\s[{])`, 'gu'))) {
    const scope = match[1] === 'var' ? { start: 0, end: source.length } : loopAt(match.index) ?? blockAt(match.index);
    let index = match.index + match[0].length;
    do {
      const open = /^[\s,]*(?=[[{])/u.exec(source.slice(index, index + 300));
      if (open) {
        const start = index + open[0].length;
        const end = bracketEnd(source, start);
        if (end < 0) break;
        hide(source.slice(start, end), scope);
        const assigned = /^\s*(?::[^=;]*)?=/u.exec(source.slice(end, end + 300));
        if (!assigned) break;
        index = expressionEnd(source, end + assigned[0].length);
        continue;
      }
      if (source[index] === ',') index++;
      const declared = at(declarator, source, index);
      if (!declared) {
        const name = at(bareName, source, index);
        if (name) bind(name[1], scope);
        break;
      }
      const [, name, assigned] = declared;
      const start = declarator.lastIndex;
      index = assigned ? expressionEnd(source, start) : start;
      if (assigned) bind(name, scope, [start, index]);
      if (match[1] === 'const') continue;
      const writes = new RegExp(`${nameStart}(?<!\\b(?:const|let|var)\\s+)${name.replaceAll('$', '\\$')}\\s*([-+*/%&|^?]*)=(?![=>])`, 'gu');
      for (const write of source.matchAll(writes)) {
        if (write.index < scope.start || write.index >= scope.end) continue;
        const from = write.index + write[0].length;
        bind(name, scope, write[1] ? null : [from, expressionEnd(source, from)]);
      }
    } while (source[index] === ',');
  }

  function lookup(name, position) {
    const visible = (bindings.get(name) ?? []).filter(({ start, end }) => start <= position && position < end);
    if (!visible.length) return null;
    const { start, end } = visible.reduce((inner, binding) => binding.end - binding.start < inner.end - inner.start ? binding : inner);
    const key = `${name}:${start}:${end}`;
    if (memo.has(key)) return memo.get(key);
    memo.set(key, null);
    const escaped = name.replaceAll('$', '\\$');
    const mutated = new RegExp(String.raw`${nameStart}${escaped}(?:(?:\??\.[\p{L}\p{N}_$]+|\[[^\]\n]*\])+\s*[-+*/%&|^?]*=(?![=>])|\.(?:push|unshift|splice|fill)\()|\bObject\.assign\(\s*${escaped}(?![\p{L}\p{N}_$])`, 'u');
    const known = mutated.test(source) ? null : union(visible.filter(binding => binding.start === start && binding.end === end)
      .map(({ value }) => value && (value.body ? functionValue(...value.body) : evaluate(...value))));
    memo.set(key, known);
    return known;
  }

  function union(groups) {
    if (!groups.length || groups.includes(null)) return null;
    const values = new Map(groups.flat().map(value => [value.text ?? value, value]));
    return values.size > 100 ? null : [...values.values()];
  }

  const textValues = chars => chars && chars.map(text => ({ text }));

  function endings(start, end) {
    const values = evaluate(start, end);
    return values?.every(value => value.text) ? values.map(value => value.text) : null;
  }

  function trim(start, end) {
    const code = source.slice(start, end);
    return [start + code.length - code.trimStart().length, end - code.length + code.trimEnd().length];
  }

  function splitTop(start, stop) {
    const parts = [];
    while (start < stop) {
      const end = Math.min(expressionEnd(source, start), stop);
      const [from, to] = trim(start, end);
      if (from < to) parts.push([from, to]);
      start = end + 1;
    }
    return parts;
  }

  function templateValues(start, stop) {
    const slotEnds = new Map();
    for (let index = start; index < stop; index++) {
      if (source[index] === '\\') index++;
      else if (source.startsWith('${', index)) {
        const end = interpolationEnd(source, index);
        slotEnds.set(end - start, { index: index - start, end: end - start });
        index = end - 1;
      }
    }
    return textValues(endingsBefore(source.slice(start, stop), stop - start, slotEnds,
      slot => endings(start + slot.index + 2, start + slot.end - 1)));
  }

  function objectValues(start, stop) {
    const props = new Map();
    for (const [from, to] of splitTop(start, stop)) {
      const code = source.slice(from, to);
      const pair = new RegExp(`^(?:(${identifier}|\\d+)|"([^"\\\\]*)"|'([^'\\\\]*)')\\s*(?::|$)`, 'u').exec(code);
      const method = new RegExp(`^(?:async\\s+)?(${identifier})\\s*\\(`, 'u').exec(code);
      if (pair) props.set(pair[1] ?? pair[2] ?? pair[3], [pair[0].endsWith(':') ? from + pair[0].length : from, to]);
      else if (method) props.set(method[1], null);
      else return null;
    }
    return [{ props }];
  }

  function functionValue(start, end) {
    if (source[start] !== '{') return [{ returns: [[start, end]] }];
    const returns = [...source.slice(start, end).matchAll(new RegExp(`${nameStart}return(?![\\p{L}\\p{N}_$])`, 'gu'))].map(match => {
      const from = start + match.index + match[0].length;
      return [from, expressionEnd(source, from)];
    });
    return [{ returns }];
  }

  const evaluateAll = ranges => union(ranges.map(range => range && evaluate(...range)));

  function member(values, key) {
    return union(values.map(value => {
      if (!value.props) return null;
      return key === undefined ? evaluateAll([...value.props.values()]) : evaluateAll([value.props.get(key) ?? null]);
    }));
  }

  // 위치가 같으면 범위와 결과도 같다. 계산 중인 표현식을 다시 만나면 순환이므로 null로 본다.
  function evaluate(from, to) {
    const [start, end] = trim(from, to);
    const key = `${start}:${end}`;
    if (!memo.has(key)) {
      memo.set(key, null);
      if (depth < 100) {
        depth++;
        memo.set(key, evaluateRange(start, end));
        depth--;
      }
    }
    return memo.get(key);
  }

  function evaluateRange(start, end) {
    const cast = /\s+(?:as|satisfies)\s+[\w$.<>[\]|\s]+$/u.exec(source.slice(start, end));
    if (cast) end = start + cast.index;
    if (start >= end) return null;

    const name = at(new RegExp(identifier, 'uy'), source, start)?.[0];
    const head = source[start] === '(' ? bracketEnd(source, start) : name ? start + name.length : -1;
    const arrow = head > 0 && /^\s*(?::[^=;{}()]*)?=>\s*(?=\S)/u.exec(source.slice(head, end));
    if (arrow) return functionValue(head + arrow[0].length, end);
    if (name === 'function') {
      const params = source.indexOf('(', head);
      const body = /^function\s*\*/u.test(source.slice(start, end)) ? -1 : source.indexOf('{', bracketEnd(source, params));
      return body < 0 || body >= end ? null : functionValue(body, end);
    }

    const operators = [];
    for (let index = start; index < end; index++) {
      const next = '([{'.includes(source[index]) ? bracketEnd(source, index) : tokenEnd(source, index);
      if (next < 0) return null;
      if (next > index) index = next - 1;
      else {
        const found = at(operator, source, index)?.[0];
        if (found && found !== '?.') operators.push({ index, op: found });
        if (found) index += found.length - 1;
      }
    }
    const question = operators.findIndex(({ op }) => op === '?');
    if (question >= 0) {
      let depth = 0;
      const colon = operators.slice(question).find(({ op }) => {
        if (op === '?') depth++;
        return op === ':' && --depth === 0;
      });
      return colon ? evaluateAll([[operators[question].index + 1, colon.index], [colon.index + 1, end]]) : null;
    }
    const fallback = operators.find(({ op }) => op === '||' || op === '??');
    if (fallback) return evaluateAll([[start, fallback.index], [fallback.index + 2, end]]);
    if (operators.length) {
      if (operators.some(({ op }) => op !== '+')) return null;
      const { index } = operators.at(-1);
      return /[₩￦]\s?['"\x60]\s*$/u.test(source.slice(start, index)) ? [{ text: currency }] : evaluate(index + 1, end);
    }
    return chain(start, end, name);
  }

  function chain(from, end, name) {
    const frozen = source.startsWith('Object.freeze(', from);
    const start = frozen ? from + 'Object.freeze'.length : from;
    const first = source[start];
    let cursor = '([{'.includes(first) ? bracketEnd(source, start) : name ? start + name.length : tokenEnd(source, start);
    if (cursor <= start || cursor > end) return null;
    const inside = [start + 1, cursor - 1];
    let values = first === '(' ? evaluate(...inside)
      : first === '{' ? objectValues(...inside)
      : first === '[' ? [{ props: new Map(splitTop(...inside).map((range, index) => [String(index), range])) }]
      : first === '`' ? templateValues(...inside)
      : first === '"' || first === "'" ? textValues(endingsBefore(source.slice(...inside), cursor - start - 2, new Map()))
      : name ? lookup(name, start) : null;
    const step = new RegExp(`\\s*(?:\\??\\.\\s*(${identifier})|(?:\\?\\.\\s*)?(?=[[(]))`, 'uy');
    while (values && cursor < end) {
      const next = at(step, source, cursor);
      if (!next) return null;
      cursor = step.lastIndex;
      if (next[1]) values = member(values, next[1]);
      else {
        const close = bracketEnd(source, cursor);
        if (close < 0 || close > end) return null;
        const key = source.slice(cursor + 1, close - 1).trim();
        if (source[cursor] === '(') values = union(values.map(value => value.returns ? evaluateAll(value.returns) : null));
        else values = member(values, /^(?:\d+|(["'])[^"'\\]*\1)$/u.test(key) ? key.replace(/["']/gu, '') : undefined);
        cursor = close;
      }
    }
    return values;
  }

  return endings;
}

const failure = /(?:하지\s못했(?:습니다|어요)|실패했(?:습니다|어요)|오류가\s발생|(?:불러오지|저장하지|삭제하지)\s못(?!하게|하도록))/gu;
const recovery = /다시|시도|확인|문의|새로고침|변경|선택|입력|해\s주세요|보세요|눌러|그대로|유지|남아|보존|바뀌지|저장되지/u;
const blockTag = /<\/?(?!(?:a|abbr|b|br|code|em|i|mark|small|span|strong|u)\b)[A-Za-z][^<>]*>/gu;

function literalRanges(source, start = 0, stop = source.length, ranges = []) {
  for (let index = start; index < stop; index++) {
    const end = tokenEnd(source, index);
    if (end <= index) continue;
    if (source[index] !== '/') ranges.push({ start: index, end });
    if (source[index] === '`') {
      for (let inner = index + 1; inner < end - 1; inner++) {
        if (source[inner] === '\\') inner++;
        else if (source.startsWith('${', inner)) {
          const close = interpolationEnd(source, inner);
          literalRanges(source, inner + 2, close - 1, ranges);
          inner = close - 1;
        }
      }
    }
    index = end - 1;
  }
  return ranges;
}

function isKey(source, start, end) {
  return /^["']/u.test(source[start]) && /^\s*:/u.test(source.slice(end, end + 100)) && /[{,]\s*$/u.test(source.slice(Math.max(0, start - 100), start));
}

// 문구를 담은 가장 안쪽 문자열, 문자열 밖이면 블록 태그 사이나 한 줄을 한 단위로 본다.
function copyRange(source, index, context) {
  const literal = context.literals.findLast(range => range.start <= index && index < range.end);
  if (literal) return literal;
  let start = 0;
  let end = source.length;
  context.boundaries ??= [...source.matchAll(context.markup ? blockTag : /\n/gu)].map(match => ({ start: match.index, end: match.index + match[0].length }));
  for (const boundary of context.boundaries) {
    if (boundary.end <= index) start = boundary.end;
    else {
      // 태그 속성에 있는 문구는 그 태그만 본다.
      end = boundary.start <= index ? boundary.end : boundary.start;
      if (boundary.start <= index) start = boundary.start;
      break;
    }
  }
  return { start, end };
}

const malformedJosa = new RegExp(String.raw`(?:\((?:을|은|이|과)\)(?:를|는|가|와)|를\(을\)|는\(은\)|가\(이\)|와\(과\))${josaEnd}`, 'gu');
const dialogue = /“[^”\n]+”|‘[^’\n]+’|「[^」\n]+」|『[^』\n]+』/gu;
const quotes = new RegExp(`${dialogue.source}|"[^"\\n]+"|'[^'\\n]+'`, 'gu');
const whitespace = text => text.replace(/[^\r\n]/g, ' ');
const likeLabel = /^(?:[\p{L}\p{N}]+(?:(?:\s+(?:및|또는)|[과와])\s+|\s*[·/]\s*))?좋아요$/u;
const styleRules = [
  ['particle-order', malformedJosa, '두 조사 형태의 순서를 확인하세요. 예를 들어 을(를)로 쓸 수 있습니다.'],
  ['completion-adverb', /성공적으로\s*(?:완료[가-힣]*|[가-힣]+?\s*(?:완료|됐|되었|했|하였|됨|함)[가-힣]*)/gu, '결과 표현만으로 성공이 드러나는지 확인하세요.'],
  ['nominal-ability', /사용이\s+불가능|하는\s+것이\s+(?:불)?가능/gu, '동작을 나타내는 동사로 풀어 쓰되 가능 여부와 제한을 보존하세요.'],
  ['literal-you', /(?<![\p{L}\p{N}_])당신의(?![\p{L}\p{N}_])/gu, '누구의 것인지 문맥에서 분명하면 대명사를 덜어 낼 수 있습니다.'],
  ['passive-review', /(?:되어|보여)(?:지(?:다|고|면|는|지|게|기|며|도록|(?=$|\s))|진|질|집|져|졌)/gu, '피동의 뜻이 겹치는지 확인하고 누가 한 일인지 보존하세요.'],
  ['deferential-request', /[가-힣]*해\s*주시(?:기를?|길)\s*바랍/gu, '팀의 말투와 공지의 격식을 확인하고, 일반 안내라면 요청을 짧게 쓸 수 있습니다.'],
  ['made-passive', /만들어(?:지[가-힣]*|진|질|집[가-힣]*|져[가-힣]*|졌[가-힣]*)/gu, '만들어지다는 표준어이며 문법 오류가 아닙니다. 행위자를 알 때만 능동 표현을 검토하세요.', 'info'],
];

function lint(file, entries, context) {
  const raw = Boolean(context);
  const endings = { 합쇼체: { count: 0, samples: [] }, 해요체: { count: 0, samples: [] } };
  for (const { location, value } of entries) {
    const copyText = raw ? context.copy : value;
    if (!korean.test(copyText)) continue;
    const lineBreaks = raw ? [...value.matchAll(/\n/gu)].map(match => match.index) : [];
    function locate(index) {
      if (!raw) return location;
      let low = 0;
      let high = lineBreaks.length;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (lineBreaks[mid] < index) low = mid + 1;
        else high = mid;
      }
      return { line: low + 1 };
    }
    const reported = new Set();
    for (const { index, 0: phrase } of copyText.matchAll(failure)) {
      const { start, end } = raw ? copyRange(copyText, index, context) : { start: 0, end: value.length };
      if (reported.has(start) || (raw && isKey(copyText, start, end)) || recovery.test(copyText.slice(start, end))) continue;
      reported.add(start);
      const before = /(?:\$?\{[^{}]*\}|[^.!?…\n"'`<>{}])*$/u.exec(copyText.slice(Math.max(start, index - 200), index))[0];
      const after = /^[^.!?…\n"'`<>]*[.!?…]?/u.exec(copyText.slice(index + phrase.length, end))[0];
      result.findings.push({ file, ...locate(index), rule: 'dead-end-failure', severity: 'info', match: (before + phrase + after).trim(),
        message: '같은 문자열에 다음 행동이나 보존된 상태가 없습니다. 화면에 함께 나오는 안내가 있는지 확인하세요.' });
    }
    for (const visible of raw ? [value] : readMessage(value).reviews) {
      const slots = [];
      const starts = /[{$%]/gu;
      let start;
      let withoutSlots = '';
      let cursor = 0;
      while ((start = starts.exec(visible))) {
        const index = start.index;
        const token = visible.startsWith('%%', index) ? '%%' : placeholderAt(visible, index);
        if (!token) continue;
        const end = index + token.length;
        if (token !== '%%') slots.push({ index, end });
        withoutSlots += visible.slice(cursor, index) + whitespace(token);
        starts.lastIndex = cursor = end;
      }
      withoutSlots += visible.slice(cursor);
      const quoted = [];
      const copy = withoutSlots.replace(raw ? dialogue : quotes, (quote, index) => {
        if (!korean.test(quote)) return quote;
        quoted.push({ start: index, end: index + quote.length });
        return whitespace(quote);
      });
      const report = (index, match, rule, severity, message) =>
        result.findings.push({ file, ...locate(index), rule, severity, match, message });
      const reportWrong = (index, match, ends, particle) => {
        const words = [...new Set(ends.map(char => char === currency ? '원' : char))].join("', '");
        const fixes = [...new Set(ends.map(char => fittingJosa(char, particle)))].join(' 또는 ');
        report(index, match, 'wrong-josa', 'review', `끝소리와 조사가 맞지 않습니다. '${words}' 뒤: ${particle} → ${fixes}`);
      };
      const reportCurrency = (index, match) => report(index, match, 'currency-josa', 'info',
        "₩ 금액 바로 뒤에 조사가 붙었습니다. '24,600원이'처럼 '원'으로 표기하면 자연스럽게 읽힙니다.");
      const slotEnds = new Map(slots.map(slot => [slot.end, slot]));
      const resolveSlot = slot => context?.resolveSlot(slot) ?? null;
      for (const { index, end } of slots) {
        const direct = at(josa, visible, end);
        const tail = direct || at(unitJosa, visible, end) || at(innerJosa, visible, end);
        if (!tail || quoted.some(quote => quote.start < index && index < quote.end)) continue;
        const [text, particle] = tail;
        const match = visible.slice(index, end + text.length);
        const ends = endingsBefore(visible, end + text.length - particle.length, slotEnds, resolveSlot);
        const wrong = ends?.filter(char => fittingJosa(char, particle) !== particle);
        if (ends?.includes(currency)) reportCurrency(index, match);
        if (wrong?.length && wrong.length === ends.length) reportWrong(index, match, ends, particle);
        else if (direct && wrong?.length !== 0) {
          report(index, match, 'fixed-josa', 'review', '값의 받침에 따라 조사나 서술격 어미가 달라질 수 있습니다.');
        }
      }
      for (const { index, 0: match, 1: particle } of copy.matchAll(wonJosa)) {
        reportCurrency(index, match);
        if (fittingJosa(currency, particle) !== particle) reportWrong(index, match, [currency], particle);
      }
      for (const [rule, pattern, message, severity = 'review'] of styleRules) {
        for (const match of copy.matchAll(pattern)) {
          result.findings.push({ file, ...locate(match.index), rule, severity, match: match[0], message });
        }
      }
      const sentences = copy.matchAll(/[^.!?…\n"'`<>]+([.!?…]|(?=[\n"'`<>])|$)/gu);
      for (const match of sentences) {
        const [sentence, punctuation] = match;
        if (punctuation === '?') continue;
        const ending = sentence.trim().replace(/[.!…]+$/u, '').trimEnd();
        if (likeLabel.test(ending)) continue;
        const formal = /[가-힣]니다$/u.test(ending) && (ending.at(-3).charCodeAt(0) - 0xac00) % 28 === 17;
        const polite = /(?:해|돼|봐|줘|와|가|아|어|네|워|려|겨|켜|에|예)요$|죠$/u.test(ending);
        if (formal || polite) {
          const register = formal ? '합쇼체' : '해요체';
          const bucket = endings[register];
          bucket.count++;
          if (bucket.samples.length < 5) bucket.samples.push({ register, ...locate(match.index + sentence.search(/\S/u)), match: ending });
        }
      }
    }
  }
  const [formal, polite] = Object.values(endings);
  if (formal.count && polite.count) {
    const forms = { 합쇼체: formal.count, 해요체: polite.count };
    const locations = formal.count === polite.count ? [...formal.samples.slice(0, 3), ...polite.samples.slice(0, 2)]
      : (formal.count < polite.count ? formal : polite).samples;
    result.findings.push({ file, rule: 'mixed-register', severity: 'review', forms, locations,
      message: '해요체와 합쇼체가 함께 쓰였습니다. 같은 역할의 문구인지 확인하세요.' });
  }
}

function collectJson(value, key = '', entries = new Map()) {
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  entries.set(key, { type, value, location: { key } });
  if (type === 'object' || type === 'array') {
    for (const [part, child] of Object.entries(value)) {
      collectJson(child, `${key}/${part.replaceAll('~', '~0').replaceAll('/', '~1')}`, entries);
    }
  }
  return entries;
}

function maskSource(source, ext, keepStrings = false) {
  const code = codeExt.test(ext);
  const markup = markupExt.test(ext);
  const yaml = /^\.ya?ml$/u.test(ext);
  const cues = /https?:\/\/|<!--|\b(?:import|export)\b|[/'"`#]/gu;
  const url = /https?:\/\/[^\s<>"'`]+/uy;
  const htmlComment = /<!--[\s\S]*?(?:-->|$)/uy;
  const yamlComment = /#[^\r\n]*/uy;
  const staticModule = /(?:import|export)\s+(?:(?:[\p{L}\p{N}_$*,\s]|\{[^{}]*\})*?\bfrom\s*)?(?:"[^"\n]*"|'[^'\n]*')/uy;
  let output = '';
  let cursor = 0;
  let match;
  while ((match = cues.exec(source))) {
    const index = match.index;
    const mark = match[0];
    let hidden;
    if (mark.startsWith('http')) hidden = at(url, source, index);
    else if (markup && mark === '<!--') hidden = at(htmlComment, source, index);
    else if (code && mark === '/') hidden = at(codeComment, source, index) || regexAt(source, index);
    else if (code && (mark === 'import' || mark === 'export')) hidden = at(staticModule, source, index);
    else if (yaml && mark === '#' && (index === 0 || /\s/u.test(source[index - 1]))) hidden = at(yamlComment, source, index);
    else if ((code || yaml || markup) && (mark === '"' || mark === "'")) {
      const quote = at(codeQuote, source, index);
      if (!quote) continue;
      const end = index + quote[0].length;
      cues.lastIndex = end;
      if (code && !keepStrings) {
        const prefix = source.slice(source.lastIndexOf('\n', index - 1) + 1, index);
        const path = /\b(?:from\s*|import\s*|(?:require|import)\s*\(\s*)$/u.test(prefix);
        const attribute = /\b(?:className|class|id|key|name|testID|data-testid)\s*=\s*\{?\s*$/u.test(prefix);
        if (path || attribute || /^\s*(?::(?!:)|\])/u.test(source.slice(end))) hidden = quote;
      }
    } else if (code && mark === '`') {
      const end = templateEnd(source, index);
      if (end > 0) cues.lastIndex = end;
    }
    if (hidden) {
      output += source.slice(cursor, index) + whitespace(hidden[0]);
      cues.lastIndex = cursor = index + hidden[0].length;
    }
  }
  return output + source.slice(cursor);
}

function sourceContext(source, ext, masked) {
  const code = codeExt.test(ext);
  const html = ext === '.html';
  const scripts = /(<script\b[^>]*>)([\s\S]*?)(?=<\/script\s*>)/giu;
  // 주석만 가린 원문. 길이와 줄바꿈을 보존해 위치를 그대로 쓴다.
  const copy = code ? maskSource(source, ext, true)
    : html ? masked.replace(scripts, (_, open, body) => open + maskSource(body, '.js', true)) : masked;
  let script = code ? copy : '';
  if (html) {
    for (const { index, 1: open, 2: body } of copy.matchAll(scripts)) {
      const start = index + open.length;
      script += whitespace(copy.slice(script.length, start)) + body;
    }
    script += whitespace(copy.slice(script.length));
  }
  const bracedSlots = /^\.(?:jsx|tsx|vue|svelte)$/u.test(ext);
  let endings;
  return {
    copy,
    literals: literalRanges(script),
    markup: /^\.(?:jsx|tsx|vue|svelte|html|xml)$/u.test(ext),
    resolveSlot({ index, end }) {
      const open = /^(?:\$\{|\{\{?(?=\s*[\w$.]+\s*\}))/u.exec(copy.slice(index, end))?.[0];
      if (!open || !script || (open !== '${' && !bracedSlots)) return null;
      endings ??= createResolver(script);
      return endings(index + open.length, end - (open === '{{' ? 2 : 1));
    },
  };
}

function readText(file) {
  const bytes = readFileSync(file);
  if (bytes.includes(0)) return null;
  try { return utf8.decode(bytes); } catch { return null; }
}

function scan(file, seen, explicitPaths) {
  const absolute = resolve(file);
  if (seen.has(absolute)) return;
  seen.add(absolute);
  function skip(reason) {
    result.skipped.push(file);
    if (explicitPaths.has(absolute)) result.errors.push({ file, message: reason });
  }
  try {
    const stat = lstatSync(file);
    if (stat.isSymbolicLink()) {
      skip('심볼릭 링크입니다. 원본 경로를 지정하세요.');
    } else if (stat.isDirectory()) {
      for (const child of readdirSync(file).sort()) {
        const path = join(file, child);
        if (child.startsWith('.') || child === 'node_modules') {
          if (!explicitPaths.has(resolve(path))) result.skipped.push(path);
        } else {
          scan(path, seen, explicitPaths);
        }
      }
    } else {
      const ext = extname(file).toLowerCase();
      if (!stat.isFile() || (ext !== '.json' && ext !== '.txt' && ext !== '' && !sourceExt.test(ext))) {
        skip(stat.isFile() ? `지원하지 않는 형식입니다 (${ext}).` : '일반 파일이 필요합니다.');
        return;
      }
      const source = readText(file);
      if (source === null) {
        skip('UTF-8 텍스트로 읽을 수 없습니다.');
        return;
      }
      const raw = sourceExt.test(ext);
      const masked = raw && maskSource(source, ext);
      const entries = ext === '.json' ? [...collectJson(JSON.parse(source)).values()].filter(entry => entry.type === 'string')
        : raw ? [{ value: masked }]
        : source.split(/\r?\n/u).map((value, index) => ({ value, location: { line: index + 1 } }));
      lint(file, entries, raw ? sourceContext(source, ext, masked) : undefined);
      result.scanned.push(file);
    }
  } catch (error) {
    result.errors.push({ file, message: error.message });
  }
}

function compare(before, after) {
  const asJson = file => extname(file).toLowerCase() === '.json';
  if (asJson(before) !== asJson(after)) throw new Error('JSON과 일반 텍스트는 서로 비교할 수 없습니다.');
  if ([before, after].some(file => codeExt.test(extname(file).toLowerCase()))) {
    throw new Error('소스에서는 비교할 문구를 일반 텍스트로 추출해 주세요.');
  }
  function load(file) {
    if (!lstatSync(file).isFile()) throw new Error(`${file}: 일반 파일이 필요합니다.`);
    const source = readText(file);
    if (source === null) throw new Error(`${file}: UTF-8 텍스트가 필요합니다.`);
    const entries = collectJson(asJson(file) ? JSON.parse(source) : source);
    result.scanned.push(file);
    return entries;
  }
  const original = load(before);
  const candidate = load(after);
  for (const key of new Set([...original.keys(), ...candidate.keys()])) {
    const a = original.get(key);
    const b = candidate.get(key);
    let finding;
    if (a?.type !== b?.type) finding = ['key-or-type', '키가 추가 또는 삭제됐거나 값의 자료형이 달라졌습니다.'];
    else if (a.type === 'string') {
      const left = readMessage(a.value);
      const right = readMessage(b.value);
      if (!left.valid || !right.valid) finding = ['invalid-markup-or-icu', '원본이나 수정본의 태그 짝 또는 ICU 분기를 확인하세요.'];
      else if (left.signature !== right.signature) finding = ['token-change', '자리표시자, 서식 인수, ICU 분기 또는 마크업 등 보존할 요소가 달라졌습니다.'];
    } else if (!['object', 'array'].includes(a.type) && a.value !== b.value) {
      finding = ['non-copy-value-change', '문자열 이외의 값이 달라졌습니다.'];
    }
    if (finding) {
      const [rule, message] = finding;
      result.findings.push({ file: after, before, key, rule, severity: 'difference', message });
    }
  }
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log(help);
} else {
  const json = args.includes('--json');
  const paths = args.filter(arg => arg !== '--json');
  try {
    if (paths[0] === '--compare' && paths.length === 3 && paths.slice(1).every(arg => !arg.startsWith('-'))) {
      compare(paths[1], paths[2]);
    } else if (paths.length && paths.every(arg => !arg.startsWith('-'))) {
      const seen = new Set();
      const explicitPaths = new Set(paths.map(path => resolve(path)));
      for (const path of paths) scan(path, seen, explicitPaths);
    } else {
      throw new Error('인수를 확인하세요. 사용법은 --help에서 볼 수 있습니다.');
    }
  } catch (error) {
    result.errors.push({ message: error.message });
  }
  if (json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const { file, line, key, rule, severity, message, match, forms, locations } of result.findings) {
      console.log(`${file}:${line ?? (key || '<전체>')} [${severity}] ${rule} ${message}${match ? ` (${JSON.stringify(match)})` : ''}`);
      if (forms) console.log(`  ${Object.entries(forms).map(([name, count]) => `${name} ${count}개`).join(' · ')}`);
      for (const sample of locations ?? []) console.log(`  ${sample.register} ${sample.line ?? (sample.key || '<전체>')} ${JSON.stringify(sample.match)}`);
    }
  }
  for (const { file, message } of result.errors) console.error(file ? `${file}: ${message}` : message);
  if (!json) console.error(`검사 ${result.scanned.length}개 · 건너뜀 ${result.skipped.length}개`);
  process.exitCode = result.errors.length ? 2 : result.findings.some(finding => finding.severity !== 'info') ? 1 : 0;
}
