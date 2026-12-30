import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, test } from 'node:test';

const references = new URL('../references/', import.meta.url);
const read = name => readFileSync(new URL(name, references), 'utf8');

const maxWriteBytes = 5000;
const maxWriteShare = 0.35;
const maxTotalShare = 0.25;

// 예시의 소재를 드러내는 명사만 둔다. 목록, 설정, 권한처럼 어느 제품에나 나오는 말은 넣지 않는다.
const domains = {
  '예약·일정': /예약|회의실|체크인|방문|일정(?![하한])/gu,
  '주문·배송': /주문|배송|상품|장바구니|쿠폰|송장|반품/gu,
  '결제·금융': /결제|환불|청구|계좌|이체|수수료|영수증/gu,
  '강의·콘텐츠': /강의|수강|수업|과제|영상|기사/gu,
  '배포·개발': /배포|빌드|저장소|브랜치|커밋/gu,
  '티켓·문의': /티켓|상담|(?<![가-힣])문의/gu,
  '게시글·커뮤니티': /게시글|게시물|댓글|팔로우|커뮤니티/gu,
  '계정·인증': /계정|로그인|비밀번호|프로필|회원|인증/gu,
  '파일·문서': /파일|문서|폴더|보고서|업로드/gu,
  '구독·요금제': /구독|요금제|플랜|멤버십|무료 체험/gu,
  '공공·민원': /민원|증명서|신청서|접수증|주민등록/gu,
};

// 표의 행과 목록 항목은 줄 전체를, 나머지 본문은 인용한 부분만 예시로 본다.
function examples(markdown) {
  return markdown.split('\n').flatMap(line => /^\s*(?:\||[-*]\s|\d+\.\s)/u.test(line)
    ? [line] : line.match(/‘[^’]+’|“[^”]+”|"[^"]+"|`[^`]+`/gu) ?? []);
}

function measure(markdown) {
  const text = examples(markdown).join('\n');
  const counts = Object.entries(domains).map(([domain, words]) => [domain, text.match(words)?.length ?? 0]);
  const total = counts.reduce((sum, [, count]) => sum + count, 0);
  return counts.filter(([, count]) => count).sort((a, b) => b[1] - a[1])
    .map(([domain, count]) => ({ domain, count, share: count / total }));
}

function assertBalanced(markdown, limit) {
  const measured = measure(markdown);
  const report = measured.map(({ domain, count, share }) => `  ${domain}: ${count}회, ${(share * 100).toFixed(1)}%`).join('\n');
  assert.ok(measured.every(({ share }) => share <= limit), `한 도메인이 예시의 ${limit * 100}%를 넘습니다.\n${report}`);
}

describe('참고 문서의 도메인 균형', () => {
  test(`write.md는 ${maxWriteBytes}바이트 이하`, () => {
    const bytes = Buffer.byteLength(read('write.md'));
    assert.ok(bytes <= maxWriteBytes, `write.md가 ${bytes}바이트입니다.`);
  });

  test(`write.md: 한 도메인이 ${maxWriteShare * 100}% 이하`, () => {
    assertBalanced(read('write.md'), maxWriteShare);
  });

  test(`references 전체: 한 도메인이 ${maxTotalShare * 100}% 이하`, () => {
    const markdown = readdirSync(references).filter(name => name.endsWith('.md')).map(read).join('\n');
    assert.ok(measure(markdown).length > 0, '예시에서 도메인 명사를 찾지 못했습니다.');
    assertBalanced(markdown, maxTotalShare);
  });
});

describe('편중 측정', () => {
  test('인용·표·목록만 세고 본문은 세지 않는다', () => {
    const markdown = '주문 화면을 설명하는 본문. ‘댓글 삭제’\n| 배포 실패 |\n- 강의 등록\n1. 티켓 닫기';
    assert.deepEqual(measure(markdown).map(({ domain, count }) => [domain, count]),
      [['강의·콘텐츠', 1], ['배포·개발', 1], ['티켓·문의', 1], ['게시글·커뮤니티', 1]]);
  });

  test('다른 낱말의 일부는 세지 않는다', () => {
    assert.deepEqual(measure('- 주문의 상태를 일정하게 표시').map(({ domain, count }) => [domain, count]), [['주문·배송', 1]]);
  });

  test('한도를 넘으면 실패하고 한도까지는 허용한다', () => {
    const balanced = '- 주문\n- 강의\n- 배포\n- 티켓';
    assertBalanced(balanced, 0.25);
    assert.throws(() => assertBalanced(`${balanced}\n- 주문`, 0.25), /주문·배송: 2회, 40\.0%/u);
  });
});
