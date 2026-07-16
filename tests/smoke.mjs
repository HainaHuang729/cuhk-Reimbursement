import { chromium } from "playwright-core";
import { PDFDocument } from "pdf-lib";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";

const outputDir = path.resolve("test-output");
const appUrl = process.env.APP_URL || "http://127.0.0.1:4173/?demo=1";
await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({
  headless: true,
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
});

const page = await browser.newPage({ viewport: { width: 1440, height: 1050 }, deviceScaleFactor: 1 });
const browserErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") browserErrors.push(message.text());
});
page.on("pageerror", (error) => browserErrors.push(error.message));

try {
  await page.goto(appUrl, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.body.dataset.demoLoaded === "true");

  const title = await page.title();
  if (title !== "CUHK 报销材料装订器") throw new Error(`Unexpected title: ${title}`);
  if (await page.locator("#progress-percent").textContent() !== "100%") throw new Error("Demo pack is not complete");

  const gsPlatformLink = page.locator('a[href="https://www.gradsch.cuhk.edu.hk/pgstudent/"]');
  if (await gsPlatformLink.count() < 1) throw new Error("Graduate School Platform link is missing");
  const statsReimbursementLink = page.locator('a[href*="RPg_Conf_Grant_Reimbursement-Form_2026.pdf"]');
  if (await statsReimbursementLink.count() !== 1) throw new Error("Statistics reimbursement form is missing");
  if (!(await page.getByText("2026 年 6 月", { exact: true }).count())) throw new Error("Statistics form version is missing");

  const universityForms = page.locator("#university-forms");
  if ((await universityForms.getAttribute("open")) !== null) throw new Error("University forms should start collapsed");
  await universityForms.locator("summary").click();
  if ((await universityForms.getAttribute("open")) === null) throw new Error("University forms did not expand");
  await universityForms.locator("summary").click();
  if ((await universityForms.getAttribute("open")) !== null) throw new Error("University forms did not collapse again");

  await page.addStyleTag({ content: ".topbar { position: absolute !important; }" });
  await page.locator("#forms-panel").screenshot({ path: path.join(outputDir, "00-official-form-library.png") });
  await page.locator("#form-department").selectOption("physics");
  if (await page.locator("#department-forms").count() !== 1) throw new Error("Department accordion is missing");
  if (!(await page.getByText("Appendix I · Request Form for Reimbursement", { exact: true }).count())) {
    throw new Error("Physics reimbursement form entry did not appear");
  }
  if (await page.getByText("RPg Conference Grant · Reimbursement Form", { exact: true }).count()) {
    throw new Error("Department filter did not hide Statistics forms");
  }
  await page.locator("#form-department").selectOption("statistics");

  await page.screenshot({ path: path.join(outputDir, "01-complete-form.png"), fullPage: true });

  const transport = page.locator('[data-claim="claimTransport"]');
  await transport.uncheck();
  if (await page.locator("#material-boarding-pass").count()) throw new Error("Conditional boarding-pass item did not hide");
  await transport.check();
  if (!(await page.locator("#material-boarding-pass").count())) throw new Error("Conditional boarding-pass item did not return");

  await page.locator("#generate-button").click();
  await page.locator("#preview-panel.visible").waitFor({ state: "visible", timeout: 30000 });
  await page.waitForFunction(() => document.querySelector("#pdf-preview")?.src.startsWith("blob:"));

  const pdfSize = await page.evaluate(async () => {
    const response = await fetch(document.querySelector("#pdf-preview").src);
    return (await response.arrayBuffer()).byteLength;
  });
  if (pdfSize < 50_000) throw new Error(`Generated PDF is unexpectedly small: ${pdfSize}`);
  if (!(await page.locator("#print-button").isEnabled())) throw new Error("Print button is disabled after generation");

  const downloadPromise = page.waitForEvent("download");
  await page.locator("#download-link").click();
  const download = await downloadPromise;
  const pdfPath = path.join(outputDir, "demo-reimbursement-pack.pdf");
  await download.saveAs(pdfPath);
  const generatedPdf = await PDFDocument.load(await readFile(pdfPath));
  if (generatedPdf.getPageCount() < 9) throw new Error(`Expected at least 9 pages, got ${generatedPdf.getPageCount()}`);

  await page.screenshot({ path: path.join(outputDir, "02-pdf-preview.png"), fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(appUrl, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.body.dataset.demoLoaded === "true");
  await page.screenshot({ path: path.join(outputDir, "03-mobile.png"), fullPage: true });

  if (browserErrors.length) throw new Error(`Browser errors:\n${browserErrors.join("\n")}`);
  console.log(JSON.stringify({
    title,
    generatedPdfBytes: pdfSize,
    generatedPdfPages: generatedPdf.getPageCount(),
    screenshots: ["00-official-form-library.png", "01-complete-form.png", "02-pdf-preview.png", "03-mobile.png"],
  }, null, 2));
} finally {
  await browser.close();
}
