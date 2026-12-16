import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  (page as unknown as { __errors: string[] }).__errors = errors;
});

test.afterEach(async ({ page }) => {
  const errors = (page as unknown as { __errors: string[] }).__errors ?? [];
  expect(errors).toEqual([]);
});

test("homepage loads in Japanese with zero counts", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("文字数カウンター");
  await expect(page.getByLabel("文章を入力してください")).toBeVisible();
  await expect(page.getByText("文字数", { exact: true }).first()).toBeVisible();
});

test("typing updates counts in real time", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("文章を入力してください")
    .fill("こんにちは、世界！\nこれはテストです。");
  await expect(page.getByLabel("文字数 19", { exact: true })).toBeVisible();
  await expect(page.getByLabel("空白を除いた文字数 18")).toBeVisible();
  await expect(page.getByLabel("表示上の文字数 19")).toBeVisible();
  await expect(page.getByLabel("単語数 6")).toBeVisible();
  await expect(page.getByLabel("UTF-8バイト数 55")).toBeVisible();
  await expect(page.getByLabel("行数 2")).toBeVisible();
});

test("clear and undo", async ({ page }) => {
  await page.goto("/");
  const editor = page.getByLabel("文章を入力してください");
  await editor.fill("テスト");
  await page.getByRole("button", { name: "クリア" }).click();
  await expect(editor).toHaveValue("");
  await page.getByRole("button", { name: "元に戻す" }).click();
  await expect(editor).toHaveValue("テスト");
});

test("character limit meter shows remaining and over-limit", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("文章を入力してください").fill("あいうえお");
  await page.getByLabel("文字数の上限").fill("10");
  await expect(page.getByText("あと 5 文字入力できます。")).toBeVisible();
  await page.getByLabel("文字数の上限").fill("3");
  await expect(page.getByText("上限を 2 文字超えています。")).toBeVisible();
});

test("copy and download actions give feedback", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByLabel("文章を入力してください").fill("コピーテスト");
  await page.getByRole("button", { name: "テキストをコピー" }).click();
  await expect(page.getByText("文章をコピーしました。")).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: ".txtで保存" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("character-counter.txt");
});

test("no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("文章を入力してください")
    .fill("ひらがな カタカナ 漢字 ABC 123　👨‍👩‍👧‍👦👍🏽");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("404 page is Japanese", async ({ page }) => {
  await page.goto("/404.html");
  await expect(
    page.getByRole("heading", { name: "ページが見つかりませんでした" }),
  ).toBeVisible();
});
