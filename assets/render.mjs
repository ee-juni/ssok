// ssok README 히어로 이미지를 렌더링합니다.
// 준비: npm install --prefix /tmp/ssok-render puppeteer-core
// 실행: PUPPETEER_MODULE=/tmp/ssok-render/node_modules/puppeteer-core CHROME_PATH=/usr/bin/google-chrome node assets/render.mjs
import { createRequire } from "node:module";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const dir = dirname(fileURLToPath(import.meta.url));

function loadPuppeteer() {
  const candidates = [
    process.env.PUPPETEER_MODULE,
    "puppeteer-core",
    join(homedir(), ".local/lib/node_modules/puppeteer-core"),
    "/usr/local/lib/node_modules/puppeteer-core",
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { return require(candidate); } catch {}
  }
  throw new Error("puppeteer-core를 설치하거나 PUPPETEER_MODULE 경로를 지정하세요.");
}

const executablePath = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((path) => path && existsSync(path));

if (!executablePath) throw new Error("CHROME_PATH에 Chrome 또는 Chromium 경로를 지정하세요.");

const puppeteer = loadPuppeteer();
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox"] });

try {
  for (const theme of ["light", "dark"]) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 640, deviceScaleFactor: 2 });
    const url = pathToFileURL(join(dir, "hero.html"));
    url.searchParams.set("theme", theme);
    await page.goto(url.href, { waitUntil: "load" });
    const info = await page.evaluate(async () => {
      await document.fonts.load('400 30px "Pretendard"', "로그인이 성공적으로 완료되었습니다");
      await document.fonts.load('800 200px "Pretendard"', "ssok 눈과 뇌에 쏙 들어오는 한국어 UI 문구");
      await document.fonts.ready;
      const fonts = [...document.fonts].map((f) => f.family + ":" + f.status);
      const overflow = [];
      for (const el of document.querySelectorAll("h1, h2, .card, .card p, header, .tagline")) {
        const r = el.getBoundingClientRect();
        if (el.scrollWidth > el.clientWidth + 1 || r.left < 0 || r.right > 1280 || r.top < 0 || r.bottom > 640) {
          overflow.push({ text: el.textContent.trim(), width: el.clientWidth, scrollWidth: el.scrollWidth });
        }
      }
      // Check text itself, since inline text can overflow its parent.
      const range = document.createRange();
      for (const el of document.querySelectorAll(".card p, h1, h2")) {
        range.selectNodeContents(el);
        const text = range.getBoundingClientRect();
        const box = el.closest(".card, .intro > *, .tagline").getBoundingClientRect();
        if (text.left < box.left - 10 || text.right > box.right) {
          overflow.push({ text: el.textContent.trim(), textWidth: text.width, boxWidth: box.width });
        }
      }
      return { fonts, overflow };
    });
    const output = join(dir, `hero-${theme}.png`);
    await page.screenshot({ path: output, type: "png" });
    console.log(output, JSON.stringify(info));
    if (!info.fonts.includes("Pretendard:loaded") || info.overflow.length) process.exitCode = 1;
    await page.close();
  }
} finally {
  await browser.close();
}
