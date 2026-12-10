import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const viewports = [
  { width: 320, height: 568 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 }
];

const languages = [
  { lang: "ar", dir: "rtl" },
  { lang: "he", dir: "rtl" },
  { lang: "en", dir: "ltr" }
];

const engines = [
  ["CHROMIUM", chromium],
  ["FIREFOX", firefox],
  ["WEBKIT", webkit]
];

let passed = 0;
let failed = 0;

function check(name, condition) {
  console.log(`${name}=${condition ? "PASS" : "FAIL"}`);

  if (condition) passed++;
  else failed++;
}

console.log("========== BROWSER INFRASTRUCTURE ==========");

for (const [name, engine] of engines) {
  let browser;

  try {
    browser = await engine.launch({ headless: true });

    check(`${name}_LAUNCH`, true);

    console.log(`${name}_VERSION=${browser.version()}`);

    const context = await browser.newContext({
      serviceWorkers: "block"
    });

    await context.route("**/*", route => route.abort());

    const page = await context.newPage();

    await page.setContent(`
      <!doctype html>
      <html lang="en">
        <head>
          <title>Quality infrastructure test</title>
          <meta name="viewport"
            content="width=device-width, initial-scale=1">
        </head>
        <body>
          <main>
            <h1>Quality test</h1>
            <button id="test" style="min-height:48px">
              Continue
            </button>
          </main>
        </body>
      </html>
    `);

    await page.locator("#test").evaluate(button => {
      button.addEventListener("click", () => {
        button.dataset.clicked = "yes";
      });
    });

    await page.locator("#test").click();

    check(
      `${name}_INTERACTION`,
      await page.locator("#test")
        .getAttribute("data-clicked") === "yes"
    );

    if (name === "CHROMIUM") {
      for (const viewport of viewports) {
        await page.setViewportSize(viewport);

        for (const language of languages) {
          await page.evaluate(({ lang, dir }) => {
            document.documentElement.lang = lang;
            document.documentElement.dir = dir;
          }, language);

          const actual = await page.evaluate(() => ({
            width: window.innerWidth,
            height: window.innerHeight,
            lang: document.documentElement.lang,
            dir: document.documentElement.dir,
            overflow:
              document.documentElement.scrollWidth >
              window.innerWidth
          }));

          check(
            `FIXTURE_${viewport.width}x${viewport.height}_${language.lang}`,
            actual.width === viewport.width &&
            actual.height === viewport.height &&
            actual.lang === language.lang &&
            actual.dir === language.dir &&
            !actual.overflow
          );
        }
      }

      await page.evaluate(() => {
        document.documentElement.lang = "en";
        document.documentElement.dir = "ltr";
      });

      const clean = await new AxeBuilder({ page })
        .analyze();

      check(
        "AXE_ACCESSIBLE_FIXTURE",
        clean.violations.length === 0
      );

      await page.locator("#test").evaluate(button => {
        button.textContent = "";
      });

      const broken = await new AxeBuilder({ page })
        .analyze();

      check(
        "AXE_DETECTS_ACCESSIBILITY_FAILURE",
        broken.violations.some(
          violation => violation.id === "button-name"
        )
      );
    }

    await context.close();
  } catch (error) {
    check(`${name}_INFRASTRUCTURE`, false);
    console.log(`ERROR=${error.message}`);
  } finally {
    if (browser) await browser.close();
  }
}

console.log(`CHECKS_PASSED=${passed}`);
console.log(`CHECKS_FAILED=${failed}`);
console.log("TEST_TARGET=ISOLATED_HTML_FIXTURE");
console.log("EXTERNAL_NETWORK=BLOCKED_IN_TEST_CONTEXT");
console.log("LIVE_FIREBASE=NOT_ACCESSED");
console.log("APPLICATION_UI_TESTS=NOT_RUN");
console.log("PHYSICAL_DEVICE_TESTS=NOT_RUN");
console.log("UX_ACCEPTANCE=NOT_EVALUATED");
console.log(`STATUS=${failed ? "FAILED" : "SUCCESS"}`);

process.exitCode = failed ? 1 : 0;
