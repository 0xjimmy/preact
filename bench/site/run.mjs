// Keep the Chrome and Lighthouse dependencies out of the application and the normal test install.
import { createInterface } from "node:readline";
import { Launcher } from "chrome-launcher";
import lighthouse from "lighthouse";
import desktop from "lighthouse/core/config/desktop-config.js";
import { ReportUtils } from "lighthouse/report/renderer/report-utils.js";
import puppeteer from "puppeteer-core";

const executablePath = process.env.CHROME_PATH || Launcher.getFirstInstallation();
if (!executablePath) throw new Error("Set CHROME_PATH to a local Chrome or Chromium executable.");
const browser = await puppeteer.launch({ executablePath, args: ["--disable-extensions", "--disable-background-networking", "--disable-sync", "--no-first-run", "--disable-gpu"] });
const send = (data) => process.stdout.write(JSON.stringify(data) + "\n");
try {
  send({ browser: await browser.version(), node: process.version });
  for await (const line of createInterface({ input: process.stdin })) {
    const { url, device } = JSON.parse(line);
    const context = await browser.createBrowserContext();
    try {
      const page = await context.newPage();
      const { lhr } = await lighthouse(url, { output: "json", logLevel: "error" }, device === "desktop" ? desktop : undefined, page);
      if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
      if (lhr.finalDisplayedUrl !== url || lhr.configSettings.formFactor !== device) throw new Error("Unexpected Lighthouse target " + lhr.finalDisplayedUrl);
      const category = lhr.categories["agentic-browsing"];
      const auditRefs = category.auditRefs.map((ref) => ({ ...ref, result: lhr.audits[ref.id] }));
      // Use Lighthouse's own fraction. Some checks are informational, hidden or not applicable.
      const { numPassed, numPassableAudits } = ReportUtils.calculateCategoryFraction({ ...category, auditRefs });
      send({ lhr, agent: { passed: numPassed, total: numPassableAudits } });
    } catch (error) {
      send({ error: String(error) });
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
