import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(new URL('./check.mjs', import.meta.url));
let root;
before(async () => { root = await mkdtemp(join(tmpdir(), 'ssok-check-')); });
after(() => rm(root, { recursive: true, force: true }));

function run(...args) {
  return new Promise(done => {
    execFile(process.execPath, [checker, ...args], { encoding: 'utf8' }, (error, stdout, stderr) => {
      done({ code: error ? error.code : 0, stdout, stderr });
    });
  });
}

async function save(name, content) {
  const path = join(await mkdtemp(join(root, 'case-')), name);
  await writeFile(path, content);
  return path;
}

async function check(content, name = 'app.js') {
  const { code, stdout } = await run('--json', await save(name, content));
  const output = JSON.parse(stdout);
  assert.deepEqual(output.errors, []);
  return { code, findings: output.findings, rules: output.findings.map(finding => finding.rule) };
}

async function compare(before, after, name = 'ko.json') {
  const { code, stdout } = await run('--json', '--compare', await save(name, before), await save(name, after));
  return { code, rules: JSON.parse(stdout).findings.map(finding => finding.rule) };
}

// 표의 각 줄을 독립된 테스트로 만든다. rules는 보고 순서까지 확인한다.
function table(cases, name) {
  for (const [label, source, rules, code] of cases) {
    test(label, async () => {
      const result = await check(source, name);
      assert.deepEqual(result.rules, rules);
      assert.equal(result.code, code ?? Number(result.findings.some(finding => finding.severity !== 'info')));
    });
  }
}

const parallel = { concurrency: 8 };
const won = 'const won = (n) => `${n.toLocaleString("ko-KR")}원`;\n';

describe('A/B 테스트에서 오탐이던 조사', parallel, () => {
  table([
    ['${won(fee)}이', `${won}const s = \`취소하면 \${won(fee)}이 청구됩니다.\`;`, [], 0],
    ['${won(...)}이: 중첩된 호출 인수', `${won}const s = \`\${won(Math.round(Number(v.cost) * RATE))}이 청구됩니다.\`;`, [], 0],
    ['수업(${a}~${b})과', 'const s = `‘${name}’ 수업(${a}~${b})과 겹칩니다.`;', [], 0],
    ['${capLabel(r)}은', "const capLabel = (r) => (r.type === 'live' ? '최대 수강 인원' : '최대 시청 인원');\nconst s = `${capLabel(r)}은 ${r.cap}명입니다.`;", [], 0],
    ['${monthLabel(d)}은', 'const monthLabel = (s) => `${Number(s.slice(5, 7))}월`;\nconst s = `${monthLabel(d)}은 한도를 모두 썼습니다.`;', [], 0],
    ['${kind}이', "const kind = { shipped: '발송한 주문', pending: '결제를 기다리는 주문' }[state.filter];\nconst s = `${kind}이 없어요`;", [], 0],
    ['${kind}이: 다른 함수에 같은 이름의 매개변수', "function a() { const kind = q ? '티켓' : '답변'; return `${kind}이 없어요`; }\nfunction b(kind) { return kind; }", [], 0],
    ['${req.name}을', "const REQUESTS = { a: { name: '업그레이드 요청' }, b: { name: '권한 요청' } };\nfunction f() { const req = REQUESTS[id]; return `${req.name}을 보냈습니다`; }", [], 0],
  ]);
});

describe('확정 오류 wrong-josa', parallel, () => {
  table([
    ['${won(fee)}가', `${won}const s = \`\${won(fee)}가 청구됩니다.\`;`, ['wrong-josa'], 1],
    ['${count}명를', 'const s = `${count}명를 초대했습니다.`;', ['wrong-josa'], 1],
    ['주문(${a})와', 'const s = `주문(${a})와 함께 보냅니다.`;', ['wrong-josa'], 1],
    ['괄호 안이 단위로 끝나도 괄호 앞말로 판정', 'const s = `댓글(${n}건)와 합칩니다.`;', ['wrong-josa'], 1],
    ['ㄹ 받침 뒤 으로', 'const m = (n) => `${n}월`;\nconst s = `${m(1)}으로 이동`;', ['wrong-josa'], 1],
    ['ㄹ이 아닌 받침 뒤 로', "const v = '게시글';\nconst w = '티켓';\nconst s = `${v}로 / ${w}로 이동`;", ['wrong-josa'], 1],
    ['받침 뒤 예요', "const w = '영상';\nconst s = `${w}예요`;", ['wrong-josa'], 1],
    ['모든 갈래가 틀림', "const w = ok ? '쿠폰' : '상품';\nconst s = `${w}를 삭제`;", ['wrong-josa'], 1],
    ['함수 선언의 여러 반환값', "function label(x) { if (x) return '승인'; return '확정'; }\nconst s = `${label(1)}가 끝났습니다.`;", ['wrong-josa'], 1],
    ['닫는 태그 뒤 조사', `${won}const s = \`<b>\${won(fee)}</b>가 청구됩니다.\`;`, ['wrong-josa'], 1],
  ]);

  test('고칠 조사와 위치를 알려 준다', async () => {
    const { findings: [finding] } = await check('\nconst s = `${count}명를 초대`;');
    assert.equal(finding.line, 2);
    assert.equal(finding.severity, 'review');
    assert.equal(finding.match, '${count}명를');
    assert.match(finding.message, /'명' 뒤: 를 → 을/u);
  });

  test('JSON 문구에도 적용한다', async () => {
    const { findings } = await check(JSON.stringify({ a: '{count}명를 초대', b: '점검({time})와 겹침', c: '점검({time})과 겹침' }), 'ko.json');
    assert.deepEqual(findings.map(({ key, rule }) => [key, rule]), [['/a', 'wrong-josa'], ['/b', 'wrong-josa']]);
  });
});

describe('판단할 수 없으면 fixed-josa', parallel, () => {
  const use = ' const s = `${x}이 없어요`;';
  table([
    ['선언이 없는 변수', 'const s = `${userName}을 삭제할까요?`;', ['fixed-josa'], 1],
    ['맞고 틀린 값이 섞임', "const x = ok ? '주문' : '문의';" + use, ['fixed-josa'], 1],
    ['일부 갈래를 모름', "const x = ok ? '답변' : name;" + use, ['fixed-josa'], 1],
    ['매개변수가 바깥 상수를 가림', "const x = '댓글';\nconst f = (x) => `${x}이 없어요`;", ['fixed-josa'], 1],
    ['반복 변수가 바깥 상수를 가림', "const x = '빌드 기록';\nfor (const x of xs) { log(`${x}이 없어요`); }", ['fixed-josa'], 1],
    ['구조 분해한 값', 'const { x } = props;' + use, ['fixed-josa'], 1],
    ['다시 대입한 변수', "let x = '수강생'; x = input.value;" + use, ['fixed-josa'], 1],
    ['속성을 바꾼 객체', "const o = { a: '상품' }; o.a = input.value; const s = `${o.a}이 없어요`;", ['fixed-josa'], 1],
    ['비동기 함수의 반환값', "async function x1() { return '배포 기록'; }\nconst s = `${x1()}이 없어요`;", ['fixed-josa'], 1],
    ['주석 속 선언', "// const x = '티켓';\n" + use, ['fixed-josa'], 1],
    ['자기 자신을 부르는 함수', 'const x1 = () => x1();\nconst s = `${x1()}이 없어요`;', ['fixed-josa'], 1],
    ['앞말이 없는 괄호', 'const s = `(${a})과 겹침`;', ['fixed-josa'], 1],
    ['길게 이어진 선언', `${Array.from({ length: 3000 }, (_, i) => `const v${i} = v${i + 1};`).join('\n')}\nconst s = \`\${v0}이 없어요\`;`, ['fixed-josa'], 1],
  ]);

  test('소스 밖의 자리표시자', async () => {
    assert.deepEqual((await check('{"a":"{name}을 삭제"}', 'ko.json')).rules, ['fixed-josa']);
    assert.deepEqual((await check('{name}을 삭제', 'copy.txt')).rules, ['fixed-josa']);
  });
});

describe('선언 추론과 형식', parallel, () => {
  table([
    ['문자열 더하기', "const x = (n) => n + '건'; const s = `${x(1)}이 있습니다`;", [], 0],
    ['바깥 상수로 돌아온 범위', "const x = '과목'; const f = (x) => x; const s = `${x}이 없어요`;", [], 0],
    ['단위 뒤 바른 조사와 낱말', 'const s = `${a}명을 ${b}일로 ${c}번가 ${d}초과 ${e}차이`;', [], 0],
    ['이미 원으로 쓴 ₩ 금액', 'const s = `₩${n}원이 청구됩니다`;', [], 0],
  ]);

  test('HTML 스크립트의 주석은 실패 문구로 보지 않는다', async () => {
    assert.deepEqual((await check('<script>\n// 저장하지 못했습니다\n</script>', 'a.html')).rules, []);
  });

  test('JSX의 중괄호와 HTML 인라인 스크립트', async () => {
    assert.deepEqual((await check("const x = '게시글';\nconst A = () => <p>{x}이 없어요</p>;", 'a.jsx')).rules, []);
    assert.deepEqual((await check("<p>안내</p>\n<script>\nconst x = '쿠폰';\nel.textContent = `${x}가 없어요`;\n</script>", 'a.html')).findings
      .map(({ line, rule }) => [line, rule]), [[4, 'wrong-josa']]);
  });
});

describe('₩ 금액 currency-josa', parallel, () => {
  table([
    ['₩ 뒤 변수', 'const s = `₩${fee}이 청구됩니다`;', ['currency-josa'], 0],
    ['₩ 금액을 돌려주는 함수', 'const won = (n) => `₩${n}`; const s = `${won(fee)}이 청구됩니다`;', ['currency-josa'], 0],
    ['고정 금액', "const s = '₩30,000이 청구됩니다';", ['currency-josa'], 0],
    ['조사도 틀림', 'const s = `₩${fee}가 청구됩니다`;', ['currency-josa', 'wrong-josa'], 1],
    ['조사가 없음', "const s = '월 ₩49,000';", [], 0],
  ]);
});

describe('막다른 실패 문구 dead-end-failure', parallel, () => {
  for (const [name, object, topic] of [
    ['copy.txt', '댓글을', '댓글은'], ['ko.json', '강의를', '강의는'], ['app.js', '배송지를', '배송지는'], ['page.html', '티켓을', '티켓은'],
  ]) {
    const wrap = text => name === 'ko.json' ? JSON.stringify({ a: text })
      : name === 'app.js' ? `const s = '${text}';` : name === 'page.html' ? `<p>${text}</p>` : text;
    test(`${name}: 다음 행동이나 상태가 없을 때만 참고로 알린다`, async () => {
      const dead = await check(wrap(`${object} 삭제하지 못했습니다.`), name);
      assert.deepEqual(dead.findings.map(({ rule, severity, match }) => [rule, severity, match]),
        [['dead-end-failure', 'info', `${object} 삭제하지 못했습니다.`]]);
      assert.equal(dead.code, 0);
      for (const text of [`${object} 삭제하지 못했습니다. 다시 시도해 주세요.`, `${object} 삭제하지 못했습니다. ${topic} 목록에 그대로 있습니다.`]) {
        assert.deepEqual(await check(wrap(text), name), { code: 0, findings: [], rules: [] });
      }
    });
  }

  table([
    ['다른 문자열의 안내는 합치지 않음', "toast('환불을 승인하지 못했습니다', '다시 시도해 주세요.');", ['dead-end-failure'], 0],
    ['템플릿 전체를 한 문자열로 봄', 'const s = `<h3>목록을 불러오지 못했습니다</h3><button>다시 시도</button>`;', [], 0],
    ['주석과 막는 동작 설명은 제외', "// 삭제하지 못했습니다\nconst s = '다른 사람이 삭제하지 못하게 합니다';", [], 0],
    ['삼항식의 앞 갈래는 보고 객체 키는 제외', "const s = ok ? '강의를 등록하지 못했습니다' : t; const m = { '저장하지 못했습니다': 'Not saved' };", ['dead-end-failure'], 0],
    ['여러 실패 표현', "const a = ['배포에 실패했어요', '오류가 발생했어요', '파일을 불러오지 못했어요'];", Array(3).fill('dead-end-failure'), 0],
  ]);
});

describe('기존 기능 회귀', parallel, () => {
  test('섞인 말투', async () => {
    const { code, findings } = await check('{"a":"저장했습니다.","b":"저장했어요."}', 'ko.json');
    assert.equal(code, 1);
    assert.equal(findings[0].rule, 'mixed-register');
    assert.deepEqual(findings[0].forms, { 합쇼체: 1, 해요체: 1 });
  });

  for (const [text, rule, code = 1] of [
    ['성공적으로 완료되었습니다', 'completion-adverb'],
    ['지금은 사용이 불가능합니다', 'nominal-ability'],
    ['당신의 계정', 'literal-you'],
    ['설정이 변경되어집니다', 'passive-review'],
    ['확인해 주시기 바랍니다', 'deferential-request'],
    ['이름을(를) / 이름를(을)', 'particle-order'],
    ['새로 만들어진 폴더', 'made-passive', 0],
  ]) {
    test(rule, async () => {
      const result = await check(text, 'copy.txt');
      assert.deepEqual([result.code, result.rules], [code, [rule]]);
    });
  }

  test('--compare는 자리표시자 변화를 찾고 순서 변경은 허용한다', async () => {
    assert.deepEqual(await compare('{"a":"{name} 님, {count}건"}', '{"a":"{count}건, {name} 님"}'), { code: 0, rules: [] });
    assert.deepEqual(await compare('{"a":"{name} 님"}', '{"a":"{user} 님"}'), { code: 1, rules: ['token-change'] });
    assert.deepEqual(await compare('{"a":"저장"}', '{"b":"저장"}'), { code: 1, rules: ['key-or-type', 'key-or-type'] });
    assert.deepEqual(await compare('<b>저장</b>', '<b>저장', 'copy.txt'), { code: 1, rules: ['invalid-markup-or-icu'] });
  });

  test('명령줄 옵션, 출력 형식, 종료 코드', async () => {
    const [help, plain, missing, usage] = await Promise.all([
      run('--help'), save('copy.txt', '{name}을 삭제').then(path => run(path)), run(join(root, 'none.txt')), run('--unknown'),
    ]);
    assert.equal(help.code, 0);
    assert.match(help.stdout, /--compare <원본> <수정본>/u);
    assert.equal(plain.code, 1);
    assert.match(plain.stdout, /copy\.txt:1 \[review\] fixed-josa /u);
    assert.match(plain.stderr, /검사 1개 · 건너뜀 0개/u);
    assert.equal(missing.code, 2);
    assert.equal(usage.code, 2);
  });
});
