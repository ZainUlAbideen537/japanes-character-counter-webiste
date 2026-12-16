"use client";

import { useMemo, useRef, useState } from "react";
import {
  analyzeText,
  countCustom,
  countOccurrences,
  wordFrequency,
} from "@/lib/counting";

type LimitMetric = "all" | "noWhitespace" | "grapheme" | "custom";

const fmt = (value: number) => value.toLocaleString("ja-JP");

function StatCard({
  label,
  value,
  note,
  primary = false,
}: {
  label: string;
  value: number | string;
  note?: string;
  primary?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] ${
        primary ? "sm:p-5" : ""
      }`}
    >
      <p className="text-sm font-bold text-sakura-muted">{label}</p>
      <p
        className={`mt-1 font-bold tabular-nums text-sakura-text ${
          primary ? "text-3xl sm:text-4xl" : "text-2xl"
        }`}
        aria-label={`${label} ${typeof value === "number" ? fmt(value) : value}`}
      >
        {typeof value === "number" ? fmt(value) : value}
      </p>
      {note ? <p className="mt-1 text-xs text-sakura-muted">{note}</p> : null}
    </div>
  );
}

export default function MainCounter() {
  const [text, setText] = useState("");
  const [previousText, setPreviousText] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [includeWhitespace, setIncludeWhitespace] = useState(true);
  const [includeLineBreaks, setIncludeLineBreaks] = useState(true);
  const [excludeEmoji, setExcludeEmoji] = useState(false);
  const [excludePunctuationSymbols, setExcludePunctuationSymbols] = useState(false);
  const [excludeHtmlTags, setExcludeHtmlTags] = useState(false);
  const [trackWord, setTrackWord] = useState("");
  const [limitInput, setLimitInput] = useState("");
  const [limitMetric, setLimitMetric] = useState<LimitMetric>("all");
  const [status, setStatus] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => analyzeText(text), [text]);
  const customCount = useMemo(
    () =>
      countCustom(text, {
        includeWhitespace,
        includeLineBreaks,
        excludeEmoji,
        excludePunctuationSymbols,
        excludeHtmlTags,
      }),
    [
      text,
      includeWhitespace,
      includeLineBreaks,
      excludeEmoji,
      excludePunctuationSymbols,
      excludeHtmlTags,
    ],
  );

  const frequentWords = useMemo(() => wordFrequency(text), [text]);
  const trackedCount = useMemo(
    () => countOccurrences(text, trackWord),
    [text, trackWord],
  );

  const limitValue = useMemo(() => {
    const parsed = Number.parseInt(limitInput, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }, [limitInput]);

  const limitCount =
    limitMetric === "all"
      ? stats.codePoints
      : limitMetric === "noWhitespace"
        ? stats.codePointsNoWhitespace
        : limitMetric === "grapheme"
          ? stats.graphemes
          : customCount;

  const limitMetricLabel =
    limitMetric === "all"
      ? "文字数（空白・改行を含む）"
      : limitMetric === "noWhitespace"
        ? "空白を除いた文字数"
        : limitMetric === "grapheme"
          ? "表示上の文字数"
          : "下の設定で数えた文字数";

  const remaining = limitValue === null ? null : limitValue - limitCount;
  const progress =
    limitValue === null ? 0 : Math.min(100, Math.round((limitCount / limitValue) * 100));

  const handleChange = (value: string) => {
    setText(value);
    if (previousText !== null) setPreviousText(null);
    if (status) setStatus(null);
  };

  const handleClear = () => {
    if (text === "") return;
    setPreviousText(text);
    setText("");
    setStatus({ kind: "success", message: "文章を消しました。" });
    textareaRef.current?.focus();
  };

  const handleUndo = () => {
    if (previousText === null) return;
    setText(previousText);
    setPreviousText(null);
    setStatus({ kind: "success", message: "文章を元に戻しました。" });
    textareaRef.current?.focus();
  };

  const handleCopy = async () => {
    if (text === "") {
      setStatus({ kind: "error", message: "コピーする文章がありません。" });
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      setStatus({ kind: "success", message: "文章をコピーしました。" });
    } catch {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.select();
        const ok = document.execCommand("copy");
        setStatus(
          ok
            ? { kind: "success", message: "文章をコピーしました。" }
            : {
                kind: "error",
                message:
                  "コピーできませんでした。文章を選択して手動でコピーしてください。",
              },
        );
      } else {
        setStatus({
          kind: "error",
          message: "コピーできませんでした。文章を選択して手動でコピーしてください。",
        });
      }
    }
  };

  const handleDownload = () => {
    if (text === "") {
      setStatus({ kind: "error", message: "保存する文章がありません。" });
      return;
    }
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "character-counter.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus({ kind: "success", message: "テキストファイルとして保存しました。" });
  };

  const handleFileOpen = async (file: File | undefined) => {
    if (!file) return;
    try {
      const content = await file.text();
      setPreviousText(text === "" ? null : text);
      setText(content);
      setStatus({
        kind: "success",
        message: "ファイルの文章を読み込みました。ファイルは外に送信されていません。",
      });
    } catch {
      setStatus({
        kind: "error",
        message: "ファイルを読み込めませんでした。テキストファイルを選んでください。",
      });
    }
  };

  const handleCsvExport = () => {
    const rows: Array<[string, string | number]> = [
      ["項目", "数"],
      ["文字数", stats.codePoints],
      ["空白を除いた文字数", stats.codePointsNoWhitespace],
      ["表示上の文字数", stats.graphemes],
      ["単語数", stats.words],
      ["UTF-8バイト数", stats.bytes],
      ["UTF-16単位", stats.utf16Units],
      ["行数", stats.lines],
      ["段落数", stats.paragraphs],
      ["文数（推定）", stats.sentences],
      ["ひらがな", stats.hiragana],
      ["カタカナ", stats.katakana],
      ["漢字", stats.kanji],
      ["英字", stats.latin],
      ["数字", stats.numeric],
      ["全角文字", stats.fullWidth],
      ["半角文字", stats.halfWidth],
      ["原稿用紙400字詰め（枚）", stats.manuscriptSheets400],
    ];
    const csv = "\uFEFF" + rows.map((row) => row.join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "character-counter-stats.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus({ kind: "success", message: "統計をCSVファイルとして保存しました。" });
  };

  const handleSelectAll = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.select();
  };

  const primaryStats = [
    { label: "文字数", value: stats.codePoints, note: "空白・改行を含む" },
    {
      label: "空白を除いた文字数",
      value: stats.codePointsNoWhitespace,
      note: "全角空白・改行も除く",
    },
    {
      label: "表示上の文字数",
      value: stats.graphemes,
      note: stats.graphemesApproximate
        ? "絵文字などを含む見た目の数（推定）"
        : "絵文字などを含む見た目の数",
    },
    {
      label: "単語数",
      value: stats.words,
      note: stats.wordsApproximate
        ? "日本語の区切りによる推定"
        : "日本語の区切りによる数",
    },
    { label: "UTF-8バイト数", value: stats.bytes, note: "バイト単位の大きさ" },
  ];

  const ratio = (value: number) =>
    stats.codePointsNoWhitespace === 0
      ? "割合 0%"
      : `割合 ${Math.round((value / stats.codePointsNoWhitespace) * 100)}%`;

  const advancedStats: Array<{ label: string; value: number | string; note?: string }> = [
    { label: "行数", value: stats.lines },
    { label: "段落数", value: stats.paragraphs },
    { label: "文数（推定）", value: stats.sentences },
    { label: "ひらがな", value: stats.hiragana, note: ratio(stats.hiragana) },
    { label: "カタカナ", value: stats.katakana, note: ratio(stats.katakana) },
    { label: "漢字", value: stats.kanji, note: ratio(stats.kanji) },
    { label: "英字", value: stats.latin },
    { label: "数字", value: stats.numeric },
    { label: "全角文字", value: stats.fullWidth },
    { label: "半角文字", value: stats.halfWidth },
    {
      label: "半角を0.5文字として",
      value: stats.halfWidthAsHalf,
      note: "全角1・半角0.5で換算",
    },
    { label: "句読点・記号", value: stats.punctuation },
    { label: "空白・改行", value: stats.whitespace },
    {
      label: "UTF-16単位",
      value: stats.utf16Units,
      note: "絵文字を2以上と数える方式",
    },
    {
      label: "原稿用紙（400字詰め）",
      value: `${fmt(stats.manuscriptSheets400)}枚`,
      note:
        stats.codePoints === 0
          ? "400字で1枚の目安"
          : `あと${fmt(stats.manuscriptRemaining400)}字で次の1枚（目安）`,
    },
    {
      label: "読む時間（目安）",
      value: `${fmt(stats.readingTimeSeconds)}秒`,
      note: "分速600字で計算",
    },
    {
      label: "音読時間（目安）",
      value: `${fmt(stats.speechTimeSeconds)}秒`,
      note: "分速300字で計算",
    },
    { label: "1行あたりの平均", value: stats.averageCharsPerLine, note: "文字／行" },
    { label: "最も長い文", value: stats.longestSentenceChars, note: "文字（推定）" },
  ];

  return (
    <div>
      <section id="counter" aria-labelledby="counter-heading" className="scroll-mt-6">
        <h2 id="counter-heading" className="sr-only">
          文字数を数える
        </h2>
        <div className="rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_8px_32px_rgba(85,70,165,0.08)] sm:p-6">
          <label htmlFor="main-text" className="text-base font-bold">
            文章を入力してください
          </label>
          <p className="mt-1 text-sm text-sakura-muted">
            入力した文章はこのブラウザの中だけで数えます。外に送信したり、保存したりしません。
          </p>
          <textarea
            id="main-text"
            ref={textareaRef}
            value={text}
            onChange={(event) => handleChange(event.target.value)}
            placeholder="ここに文章を入力、または貼り付けてください。"
            rows={10}
            className="mt-4 w-full resize-y rounded-2xl border border-sakura-border bg-sakura-surface p-4 text-base leading-relaxed text-sakura-text placeholder:text-sakura-muted"
          />
          <div className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="min-h-11 rounded-xl bg-sakura-primary px-5 py-2.5 font-bold text-sakura-on-primary transition hover:bg-sakura-primary-hover"
            >
              テキストをコピー
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
            >
              .txtで保存
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
            >
              ファイルを開く
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,text/plain"
              className="sr-only"
              aria-label="テキストファイルを選ぶ"
              onChange={(event) => {
                void handleFileOpen(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={handleCsvExport}
              className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
            >
              統計をCSVで保存
            </button>
            <button
              type="button"
              onClick={handleSelectAll}
              className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
            >
              全選択
            </button>
            {previousText !== null ? (
              <button
                type="button"
                onClick={handleUndo}
                className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-soft px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
              >
                元に戻す
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleClear}
              className="ml-auto min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-error transition hover:bg-sakura-soft"
            >
              クリア
            </button>
          </div>
          <div aria-live="polite" className="min-h-7">
            {status ? (
              <p
                role="status"
                className={`mt-3 text-sm font-bold ${
                  status.kind === "success" ? "text-sakura-success" : "text-sakura-error"
                }`}
              >
                {status.message}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section aria-label="主な数" className="mt-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {primaryStats.map((item, index) => (
            <div
              key={item.label}
              className={index === 0 ? "col-span-2 lg:col-span-1" : ""}
            >
              <StatCard label={item.label} value={item.value} note={item.note} primary />
            </div>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="options-heading"
        className="mt-6 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-6"
      >
        <h2 id="options-heading" className="text-xl font-bold">
          数え方の設定と文字数制限
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <fieldset>
            <legend className="font-bold">設定で数える文字数</legend>
            <div className="mt-3 space-y-3">
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={includeWhitespace}
                  onChange={(event) => setIncludeWhitespace(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                空白を含める
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={includeLineBreaks}
                  onChange={(event) => setIncludeLineBreaks(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                改行を含める
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={showAdvanced}
                  onChange={(event) => setShowAdvanced(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                詳細統計を表示する
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={excludeEmoji}
                  onChange={(event) => setExcludeEmoji(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                絵文字を除く
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={excludePunctuationSymbols}
                  onChange={(event) => setExcludePunctuationSymbols(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                句読点・記号を除く
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={excludeHtmlTags}
                  onChange={(event) => setExcludeHtmlTags(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                HTMLタグを除く
              </label>
            </div>
            <p className="mt-3 text-sm text-sakura-muted">
              この設定で数えると{" "}
              <strong className="text-2xl tabular-nums text-sakura-text">
                {fmt(customCount)}
              </strong>{" "}
              文字です。上の「文字数」の意味は変わりません。
            </p>
          </fieldset>

          <div>
            <label htmlFor="limit-metric" className="font-bold">
              制限に使う数え方
            </label>
            <select
              id="limit-metric"
              value={limitMetric}
              onChange={(event) => setLimitMetric(event.target.value as LimitMetric)}
              className="mt-2 min-h-11 w-full rounded-xl border border-sakura-border bg-sakura-surface px-3 py-2.5"
            >
              <option value="all">文字数（空白・改行を含む）</option>
              <option value="noWhitespace">空白を除いた文字数</option>
              <option value="grapheme">表示上の文字数</option>
              <option value="custom">左の設定で数えた文字数</option>
            </select>
            <label htmlFor="limit-value" className="mt-4 block font-bold">
              文字数の上限
            </label>
            <input
              id="limit-value"
              type="number"
              inputMode="numeric"
              min={1}
              value={limitInput}
              onChange={(event) => setLimitInput(event.target.value)}
              placeholder="例：400"
              className="mt-2 min-h-11 w-full rounded-xl border border-sakura-border bg-sakura-surface px-3 py-2.5"
            />
            {limitValue !== null && remaining !== null ? (
              <div className="mt-4">
                <p className="text-sm" aria-live="polite">
                  {limitMetricLabel}で{" "}
                  <strong className="tabular-nums">{fmt(limitCount)}</strong> /{" "}
                  <strong className="tabular-nums">{fmt(limitValue)}</strong> 文字。
                  {remaining >= 0 ? (
                    <>
                      {" "}
                      あと <strong className="tabular-nums">{fmt(remaining)}</strong>{" "}
                      文字入力できます。
                    </>
                  ) : (
                    <span className="font-bold text-sakura-error">
                      {" "}
                      上限を {fmt(Math.abs(remaining))} 文字超えています。
                    </span>
                  )}
                </p>
                <div
                  className="mt-2 h-3 overflow-hidden rounded-full bg-sakura-soft"
                  role="progressbar"
                  aria-label="文字数制限までの割合"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      remaining < 0 ? "bg-sakura-error" : "bg-sakura-primary"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-sakura-muted">{progress}%</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-sakura-muted">
                上限を入力すると、残りの文字数が表示されます。
              </p>
            )}
          </div>
        </div>
      </section>

      {showAdvanced ? (
        <section aria-labelledby="advanced-heading" className="mt-6">
          <h2 id="advanced-heading" className="text-xl font-bold">
            詳細統計
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {advancedStats.map((item) => (
              <StatCard
                key={item.label}
                label={item.label}
                value={item.value}
                note={item.note}
              />
            ))}
          </div>
        </section>
      ) : null}

      <section
        aria-labelledby="words-heading"
        className="mt-6 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-6"
      >
        <h2 id="words-heading" className="text-xl font-bold">
          言葉の出現回数
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="track-word" className="font-bold">
              数えたい言葉
            </label>
            <input
              id="track-word"
              type="text"
              value={trackWord}
              onChange={(event) => setTrackWord(event.target.value)}
              placeholder="例：レポート"
              className="mt-2 min-h-11 w-full rounded-xl border border-sakura-border bg-sakura-surface px-3 py-2.5"
            />
            <p className="mt-3 text-sm text-sakura-muted" aria-live="polite">
              {trackWord === "" ? (
                "言葉を入力すると、文章の中に何回出てくるかを表示します。"
              ) : (
                <>
                  「{trackWord}」は{" "}
                  <strong className="text-2xl tabular-nums text-sakura-text">
                    {fmt(trackedCount)}
                  </strong>{" "}
                  回出てきます。
                </>
              )}
            </p>
          </div>
          <div>
            <p className="font-bold">よく使う言葉</p>
            {frequentWords.length === 0 ? (
              <p className="mt-3 text-sm text-sakura-muted">
                文章を入力すると、よく使う言葉が表示されます。
              </p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {frequentWords.map((item) => (
                  <li
                    key={item.word}
                    className="rounded-full bg-sakura-soft px-3 py-1.5 text-sm font-bold text-sakura-primary"
                  >
                    {item.word} × {fmt(item.count)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-sakura-border bg-sakura-surface/95 px-4 py-2 backdrop-blur sm:hidden"
      >
        <p className="flex items-baseline justify-between text-sm">
          <span>
            文字数{" "}
            <strong className="text-xl tabular-nums">{fmt(stats.codePoints)}</strong>
          </span>
          <span>
            空白を除く{" "}
            <strong className="text-xl tabular-nums">
              {fmt(stats.codePointsNoWhitespace)}
            </strong>
          </span>
          <span>
            表示上{" "}
            <strong className="text-xl tabular-nums">{fmt(stats.graphemes)}</strong>
          </span>
        </p>
      </div>
      <div aria-hidden="true" className="h-14 sm:hidden" />
    </div>
  );
}
