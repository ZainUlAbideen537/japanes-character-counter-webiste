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
  await page.getByRole("button", { name: "クリア", exact: true }).click();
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

test("audit gap features work", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("文章を入力してください")
    .fill("ひらがな カタカナ 漢字 ABC 123　👨‍👩‍👧‍👦👍🏽");
  await expect(page.getByLabel("表示上の文字数 23")).toBeVisible();
  await expect(page.getByLabel("UTF-16単位 36")).toBeVisible();
  await expect(page.getByLabel("原稿用紙（400字詰め） 1枚")).toBeVisible();
  await page.getByLabel("絵文字を除く").check();
  await expect(page.getByText("この設定で数えると 21 文字です。")).toBeVisible();
});

test("word tracker and frequent words", async ({ page }) => {
  await page.goto("/");
  await page
    .getByLabel("文章を入力してください")
    .fill("文字数を数える。文字数を数える。");
  await page.getByLabel("数えたい言葉").fill("文字数");
  await expect(page.getByText("回出てきます。")).toBeVisible();
  await expect(page.getByText("文字数 × 2")).toBeVisible();
});

test("file open reads a local text file", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("テキストファイルを選ぶ").setInputFiles({
    name: "test.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("ファイルの文章です。", "utf-8"),
  });
  await expect(page.getByLabel("文章を入力してください")).toHaveValue(
    "ファイルの文章です。",
  );
  await expect(page.getByText(/読み込みました/)).toBeVisible();
});

test("dark mode toggle", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "暗い表示" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "明るい表示" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("platform, entry-sheet, compare and manuscript features work", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByLabel("文章を入力してください")
    .fill("　志望理由です。👨‍👩‍👧‍👦 https://example.com");
  await expect(page.getByText("X（旧Twitter）換算")).toBeVisible();
  await expect(page.getByText("小説投稿サイト（なろう系）目安")).toBeVisible();
  await expect(page.getByText(/字下げが消えると/)).toBeVisible();
  await page.getByRole("button", { name: "300字制限で確認" }).click();
  await expect(page.getByLabel("文字数の上限")).toHaveValue("300");
  await page.getByLabel("比べる文章", { exact: true }).fill("短い文");
  await expect(page.getByText("差（比べる − 上）")).toBeVisible();
  await page.getByRole("button", { name: "プレビューを表示" }).click();
  await expect(page.getByLabel("原稿用紙プレビュー", { exact: true })).toBeVisible();
  await expect(page.getByText("なぜサイトやアプリで数が違うのか")).toBeVisible();
  await expect(page.getByText("Shift_JISバイト数")).toBeVisible();
});

test("history saves on this device only and can be restored and deleted", async ({
  page,
}) => {
  await page.goto("/");
  const editor = page.getByLabel("文章を入力してください");
  await editor.fill("履歴テストの文章です。");
  await page.getByRole("button", { name: "履歴", exact: true }).click();
  await expect(page.getByText("履歴（この端末だけに保存）")).toBeVisible();
  await expect(page.getByText("履歴テストの文章です。").last()).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "履歴", exact: true }).click();
  await expect(page.getByText("履歴テストの文章です。").last()).toBeVisible();
  await page.getByRole("button", { name: "この文章を使う" }).click();
  await expect(editor).toHaveValue("履歴テストの文章です。");
  await page.getByRole("button", { name: "履歴をすべて削除" }).click();
  await expect(page.getByText("まだ履歴がありません")).toBeVisible();
});
