// Lighthouse (mobile) against a running build, with Playwright's chromium.
// Usage: npm run build && npm run start -- -p 3210 & npm run lighthouse -- /quick /pt/quick
import { chromium } from "@playwright/test";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const base = process.env.LH_BASE_URL ?? "http://localhost:3210";
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ["/", "/pt", "/quick", "/stops/unicamp"];
const categories = ["performance", "accessibility", "best-practices", "seo"];

const chrome = await chromeLauncher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ["--headless=new", "--no-sandbox"],
});
let failed = false;
try {
  for (const path of paths) {
    const { lhr } = await lighthouse(`${base}${path}`, {
      port: chrome.port,
      onlyCategories: categories,
      logLevel: "error",
    });
    const scores = categories.map((c) => `${c} ${Math.round(lhr.categories[c].score * 100)}`);
    console.log(`${path}: ${scores.join(" · ")}`);
    for (const audit of Object.values(lhr.audits)) {
      if (audit.score !== null && audit.score < 1 && audit.scoreDisplayMode === "binary") {
        console.log(`  - ${audit.id}: ${audit.title}`);
      }
    }
    if (lhr.categories.accessibility.score < 0.95 || lhr.categories.performance.score < 0.95) failed = true;
  }
} finally {
  chrome.kill();
}
process.exit(failed ? 1 : 0);
