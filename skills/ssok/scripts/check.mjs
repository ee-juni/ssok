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
const josa = new RegExp(String.raw`(?:</[\w.:-]+\s*>|</>|["'”’」』)\]])*(?:으로부터|으로|이에요|예요|로|은|는|이|가|을|를|과|와)${josaEnd}`, 'uy');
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

function lint(file, entries, raw = false) {
  const endings = { 합쇼체: { count: 0, samples: [] }, 해요체: { count: 0, samples: [] } };
  for (const { location, value } of entries) {
    if (!korean.test(value)) continue;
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
      for (const { index, end } of slots) {
        const tail = at(josa, visible, end);
        if (tail && !quoted.some(quote => quote.start < index && index < quote.end)) {
          const match = visible.slice(index, end + tail[0].length);
          result.findings.push({ file, ...locate(index), rule: 'fixed-josa', severity: 'review', match,
            message: '값의 받침에 따라 조사나 서술격 어미가 달라질 수 있습니다.' });
        }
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

function maskSource(source, ext) {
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
      if (code) {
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
      const entries = ext === '.json' ? [...collectJson(JSON.parse(source)).values()].filter(entry => entry.type === 'string')
        : raw ? [{ value: maskSource(source, ext) }]
        : source.split(/\r?\n/u).map((value, index) => ({ value, location: { line: index + 1 } }));
      lint(file, entries, raw);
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
