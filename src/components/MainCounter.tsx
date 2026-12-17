"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  analyzeText,
  countCustom,
  countOccurrences,
  entrySheetSimulation,
  graphemeSegments,
  wordFrequency,
} from "@/lib/counting";

type LimitMetric = "all" | "noWhitespace" | "grapheme" | "custom";

interface HistoryEntry {
  id: string;
  savedAt: string;
  text: string;
}

const HISTORY_KEY = "moji-counter-history-v1";
const HISTORY_LIMIT = 20;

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
  const [copied, setCopied] = useState(false);
  const handleCopyValue = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={handleCopyValue}
      title="クリックでこの数をコピー"
      className={`w-full rounded-2xl border border-sakura-border bg-sakura-surface p-4 text-left shadow-[0_2px_12px_rgba(85,70,165,0.06)] transition hover:bg-sakura-soft ${
        primary ? "sm:p-5" : ""
      }`}
    >
      <p className="text-sm font-bold text-sakura-muted">{label}</p>
      <p
        className={`mt-1 font-bold tabular-nums text-sakura-text ${
          primary ? "text-2xl sm:text-3xl" : "text-2xl"
        }`}
        aria-label={`${label} ${typeof value === "number" ? fmt(value) : value}`}
      >
        {typeof value === "number" ? fmt(value) : value}
      </p>
      {note ? <p className="mt-1 text-xs text-sakura-muted">{note}</p> : null}
      {copied ? (
        <p className="mt-1 text-xs font-bold text-sakura-success">コピーしました</p>
      ) : null}
    </button>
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
  const [selectionCount, setSelectionCount] = useState(0);
  const [rangeMin, setRangeMin] = useState("");
  const [rangeMax, setRangeMax] = useState("");
  const [compareText, setCompareText] = useState("");
  const [showManuscript, setShowManuscript] = useState(false);
  const [showScriptStats, setShowScriptStats] = useState(true);
  const [showByteStats, setShowByteStats] = useState(true);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [autoSaveHistory, setAutoSaveHistory] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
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

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HistoryEntry[];
        if (Array.isArray(parsed))
          queueMicrotask(() => setHistory(parsed.slice(0, HISTORY_LIMIT)));
      }
    } catch {
      // History is optional; ignore unreadable storage.
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => setSelectionCount(0));
  }, [text]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, 112), 240)}px`;
  }, [text]);

  const persistHistory = (entries: HistoryEntry[]) => {
    setHistory(entries);
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
    } catch {
      setStatus({
        kind: "error",
        message: "履歴を保存できませんでした。端末の空き容量を確認してください。",
      });
    }
  };

  const saveToHistory = (value: string, silent = false) => {
    if (value.trim() === "") {
      if (!silent)
        setStatus({ kind: "error", message: "保存する文章がありません。" });
      return;
    }
    setHistory((current) => {
      if (current[0]?.text === value) return current;
      const entry: HistoryEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        savedAt: new Date().toISOString(),
        text: value,
      };
      const next = [entry, ...current].slice(0, HISTORY_LIMIT);
      try {
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Keep the in-memory list even if storage is full.
      }
      return next;
    });
    if (!silent)
      setStatus({
        kind: "success",
        message: "履歴に保存しました。この端末の中だけに保存されます。",
      });
  };

  const autoSaveBaselineRef = useRef<string | null>(null);
  useEffect(() => {
    if (!autoSaveHistory) {
      autoSaveBaselineRef.current = null;
      return;
    }
    if (autoSaveBaselineRef.current === null) {
      autoSaveBaselineRef.current = text;
      return;
    }
    if (text === autoSaveBaselineRef.current || text.trim() === "") return;
    const timer = window.setTimeout(() => saveToHistory(text, true), 2000);
    return () => window.clearTimeout(timer);
  }, [autoSaveHistory, text]);

  const frequentWords = useMemo(() => wordFrequency(text), [text]);
  const entrySim = useMemo(() => entrySheetSimulation(text), [text]);
  const compareStats = useMemo(() => analyzeText(compareText), [compareText]);
  const manuscriptPreview = useMemo(
    () => graphemeSegments(text).slice(0, 400),
    [text],
  );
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

  const handlePaste = async () => {
    try {
      const clipboardText = await Promise.race([
        navigator.clipboard.readText(),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error("timeout")), 3000),
        ),
      ]);
      if (clipboardText === "") {
        setStatus({ kind: "error", message: "クリップボードに文章がありません。" });
        return;
      }
      setPreviousText(text === "" ? null : text);
      setText(clipboardText);
      setStatus({ kind: "success", message: "クリップボードの文章を貼り付けました。" });
    } catch {
      setStatus({
        kind: "error",
        message:
          "貼り付けできませんでした。入力欄を選んで Ctrl+V（Macは Command+V）で貼り付けてください。",
      });
      textareaRef.current?.focus();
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
      ["X換算（280上限）", stats.xWeighted],
      ["なろう系目安", stats.narouStyle],
      ["pixiv系目安", stats.pixivStyle],
      ["Shift_JISバイト数", stats.shiftJisBytes],
      ["EUC-JPバイト数", stats.eucJpBytes],
      ["ISO-2022-JPバイト数", stats.iso2022JpBytes],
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
    setSelectionCount(graphemeSegments(text).length);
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
    {
      label: "原稿用紙のマス目（目安）",
      value: stats.manuscriptCellsUsed,
      note: `字下げ込みで約${fmt(stats.manuscriptCellSheets)}枚`,
    },
    ...(showByteStats
      ? [
          { label: "Shift_JISバイト数", value: stats.shiftJisBytes },
          { label: "EUC-JPバイト数", value: stats.eucJpBytes },
          { label: "ISO-2022-JPバイト数", value: stats.iso2022JpBytes },
        ]
      : []),
  ].filter(
    (item) =>
      showScriptStats ||
      !["ひらがな", "カタカナ", "漢字", "英字", "数字"].includes(item.label),
  );

  return (
    <div>
      <section id="counter" aria-labelledby="counter-heading" className="scroll-mt-6">
        <h2 id="counter-heading" className="sr-only">
          文字数を数える
        </h2>
        <div className="rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_8px_32px_rgba(85,70,165,0.08)] sm:p-5">
          <label htmlFor="main-text" className="text-base font-bold">
            文章を入力してください
          </label>
          <p className="mt-1 text-sm text-sakura-muted">
            入力した文章はこのブラウザの中だけで数えます。外に送信しません。履歴に保存した場合のみ、この端末の中に保存されます。
          </p>
          <textarea
            id="main-text"
            ref={textareaRef}
            value={text}
            onChange={(event) => handleChange(event.target.value)}
            onSelect={(event) => {
              const el = event.currentTarget;
              setSelectionCount(
                graphemeSegments(
                  text.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0),
                ).length,
              );
            }}
            placeholder="ここに文章を入力、または貼り付けてください。"
            rows={5}
            className="mt-3 h-32 w-full resize-y overflow-y-auto rounded-2xl border border-sakura-border bg-sakura-surface p-4 text-base leading-relaxed text-sakura-text placeholder:text-sakura-muted sm:h-32"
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
              onClick={handlePaste}
              className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
            >
              貼り付け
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
            <button
              type="button"
              onClick={() => {
                saveToHistory(text);
                setShowHistory(true);
              }}
              className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
            >
              履歴に保存
            </button>
            <button
              type="button"
              aria-expanded={showHistory}
              onClick={() => setShowHistory((value) => !value)}
              className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
            >
              {showHistory ? "履歴を閉じる" : "履歴を見る"}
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
          {selectionCount > 0 ? (
            <p className="mt-3 text-sm" aria-live="polite">
              選択範囲：{" "}
              <strong className="text-xl tabular-nums">{fmt(selectionCount)}</strong>{" "}
              文字（表示上の数）
            </p>
          ) : null}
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

      {showHistory ? (
      <section
        aria-labelledby="history-heading"
        className="mt-4 rounded-2xl border border-sakura-border bg-sakura-bg p-4"
      >
        <h2 id="history-heading" className="text-lg font-bold">
          履歴（この端末だけに保存）
        </h2>
        <p className="mt-2 text-sm text-sakura-muted">
          履歴はこのブラウザの中だけに保存され、サーバーには送信されません。ほかの人には見えません。最大{HISTORY_LIMIT}件まで保存できます。
        </p>
        <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={autoSaveHistory}
            onChange={(event) => setAutoSaveHistory(event.target.checked)}
            className="h-5 w-5 accent-[#5546A5]"
          />
          入力中に自動で履歴に保存する
        </label>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-sakura-muted">
            まだ履歴がありません。文章を入力して「履歴に保存」を押してください。
          </p>
        ) : (
          <>
            <ul className="mt-4 space-y-3">
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-sakura-border bg-sakura-surface p-3"
                >
                  <p className="text-xs text-sakura-muted">
                    {new Date(entry.savedAt).toLocaleString("ja-JP")}・
                    表示上{fmt(graphemeSegments(entry.text).length)}文字
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm">{entry.text}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviousText(text === "" ? null : text);
                        setText(entry.text);
                        setStatus({
                          kind: "success",
                          message: "履歴の文章を読み込みました。",
                        });
                        textareaRef.current?.focus();
                      }}
                      className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-4 py-2 text-sm font-bold text-sakura-primary transition hover:bg-sakura-soft"
                    >
                      この文章を使う
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        persistHistory(history.filter((item) => item.id !== entry.id))
                      }
                      className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-4 py-2 text-sm font-bold text-sakura-error transition hover:bg-sakura-soft"
                    >
                      削除
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                persistHistory([]);
                try {
                  window.localStorage.removeItem(HISTORY_KEY);
                } catch {
                  // Nothing else to clear.
                }
                setStatus({ kind: "success", message: "履歴をすべて削除しました。" });
              }}
              className="mt-4 min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-error transition hover:bg-sakura-soft"
            >
              履歴をすべて削除
            </button>
          </>
        )}
      </section>
      ) : null}

      <section
        aria-label="主な数"
        className="mt-4"
      >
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
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="options-heading" className="text-lg font-bold">
          数え方の設定と文字数制限
        </h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <fieldset>
            <legend className="font-bold">設定で数える文字数</legend>
            <div className="mt-2 grid gap-x-4 sm:grid-cols-2">
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={includeWhitespace}
                  onChange={(event) => setIncludeWhitespace(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                空白を含める
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={includeLineBreaks}
                  onChange={(event) => setIncludeLineBreaks(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                改行を含める
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={showAdvanced}
                  onChange={(event) => setShowAdvanced(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                詳細統計を表示する
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={excludeEmoji}
                  onChange={(event) => setExcludeEmoji(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                絵文字を除く
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={excludePunctuationSymbols}
                  onChange={(event) => setExcludePunctuationSymbols(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                句読点・記号を除く
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={excludeHtmlTags}
                  onChange={(event) => setExcludeHtmlTags(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                HTMLタグを除く
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={showScriptStats}
                  onChange={(event) => setShowScriptStats(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                文字種の統計を表示する
              </label>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={showByteStats}
                  onChange={(event) => setShowByteStats(event.target.checked)}
                  className="h-5 w-5 accent-[#5546A5]"
                />
                バイト数の統計を表示する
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
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="range-min" className="font-bold">
                  目標の下限
                </label>
                <input
                  id="range-min"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={rangeMin}
                  onChange={(event) => setRangeMin(event.target.value)}
                  placeholder="例：1000"
                  className="mt-2 min-h-11 w-full rounded-xl border border-sakura-border bg-sakura-surface px-3 py-2.5"
                />
              </div>
              <div>
                <label htmlFor="range-max" className="font-bold">
                  目標の上限
                </label>
                <input
                  id="range-max"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={rangeMax}
                  onChange={(event) => setRangeMax(event.target.value)}
                  placeholder="例：2000"
                  className="mt-2 min-h-11 w-full rounded-xl border border-sakura-border bg-sakura-surface px-3 py-2.5"
                />
              </div>
            </div>
            {rangeMin !== "" || rangeMax !== "" ? (
              <p className="mt-3 text-sm" aria-live="polite">
                {(() => {
                  const min = Number.parseInt(rangeMin, 10);
                  const max = Number.parseInt(rangeMax, 10);
                  if (Number.isFinite(min) && limitCount < min)
                    return `目標まであと ${fmt(min - limitCount)} 文字です。`;
                  if (Number.isFinite(max) && limitCount > max)
                    return `目標を ${fmt(limitCount - max)} 文字超えています。`;
                  return "目標の範囲に入っています。";
                })()}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {showAdvanced ? (
        <section aria-labelledby="advanced-heading" className="mt-5">
          <h2 id="advanced-heading" className="text-lg font-bold">
            詳細統計
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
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
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="words-heading" className="text-lg font-bold">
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


      <section
        aria-labelledby="platform-heading"
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="platform-heading" className="text-lg font-bold">
          投稿先ごとの数え方（目安）
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 sm:gap-4">
          <StatCard
            label="X（旧Twitter）換算"
            value={`${fmt(stats.xWeighted)} / 280`}
            note={
              stats.xRemaining >= 0
                ? `あと${fmt(stats.xRemaining)}。日本語・絵文字は2、リンクは23で計算`
                : `${fmt(Math.abs(stats.xRemaining))}超えています。日本語・絵文字は2、リンクは23`
            }
          />
          <StatCard
            label="小説投稿サイト（なろう系）目安"
            value={stats.narouStyle}
            note="ルビ・空白・改行を除いた数"
          />
          <StatCard
            label="pixiv系目安"
            value={stats.pixivStyle}
            note="空白・改行も1文字として数える方式"
          />
        </div>
        <div
          className="mt-4 h-3 overflow-hidden rounded-full bg-sakura-soft"
          role="progressbar"
          aria-label="Xの280文字までの割合"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.round((stats.xWeighted / 280) * 100))}
        >
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              stats.xRemaining < 0 ? "bg-sakura-error" : "bg-sakura-primary"
            }`}
            style={{
              width: `${Math.min(100, (stats.xWeighted / 280) * 100)}%`,
            }}
          />
        </div>
        <p className="mt-2 text-xs text-sakura-muted">
          Xの数え方は公式の公開ルール（日本語・絵文字は2、英数字は1、リンクは23）で計算しています。投稿先の仕様が変わると数がずれる場合があります。
        </p>
      </section>

      <section
        aria-labelledby="entry-heading"
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="entry-heading" className="text-lg font-bold">
          エントリーシートの貼り付けチェック（目安）
        </h2>
        <p className="mt-2 text-sm text-sakura-muted">
          応募フォームに貼り付けると、行頭の字下げ（全角空白）が消えて文字数が変わることがあります。消えた場合の数を先に確認できます。
        </p>
        <p className="mt-3 text-sm" aria-live="polite">
          貼り付け前 <strong className="tabular-nums">{fmt(entrySim.before)}</strong>{" "}
          文字 → 字下げが消えると{" "}
          <strong className="tabular-nums">{fmt(entrySim.after)}</strong> 文字（
          {fmt(entrySim.removedIndentChars)}文字の字下げが消える計算）
        </p>
        <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
          {[300, 400].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setLimitInput(String(preset));
                setLimitMetric("all");
                setStatus({
                  kind: "success",
                  message: `文字数の上限を${preset}文字に設定しました。`,
                });
              }}
              className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
            >
              {preset}字制限で確認
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              if (entrySim.simulated === text) return;
              setPreviousText(text);
              setText(entrySim.simulated);
              setStatus({
                kind: "success",
                message: "字下げを消した文章に置き換えました。元に戻すこともできます。",
              });
            }}
            className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
          >
            字下げを消した文章にする
          </button>
        </div>
      </section>

      <section
        aria-labelledby="compare-heading"
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="compare-heading" className="text-lg font-bold">
          2つの文章を比べる
        </h2>
        <label htmlFor="compare-text" className="mt-4 block font-bold">
          比べる文章
        </label>
        <textarea
          id="compare-text"
          value={compareText}
          onChange={(event) => setCompareText(event.target.value)}
          placeholder="比べたい文章を入力してください。上の文章はそのまま残ります。"
          rows={3}
          className="mt-2 h-24 w-full resize-y overflow-y-auto rounded-2xl border border-sakura-border bg-sakura-surface p-4 text-base leading-relaxed text-sakura-text placeholder:text-sakura-muted"
        />
        <div className="mt-3 flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setCompareText(text)}
            className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
          >
            上の文章をここに入れる
          </button>
          <button
            type="button"
            onClick={() => {
              setPreviousText(text === "" ? null : text);
              setText(compareText);
              setCompareText(text);
            }}
            className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
          >
            入れ替える
          </button>
          <button
            type="button"
            onClick={() => setCompareText("")}
            className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-error transition hover:bg-sakura-soft"
          >
            比べる文章をクリア
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <StatCard label="上の文章" value={stats.codePoints} note="文字" />
          <StatCard label="比べる文章" value={compareStats.codePoints} note="文字" />
          <StatCard
            label="差（比べる − 上）"
            value={compareStats.codePoints - stats.codePoints}
            note="文字"
          />
          <StatCard
            label="空白を除いた差"
            value={
              compareStats.codePointsNoWhitespace - stats.codePointsNoWhitespace
            }
            note="文字"
          />
        </div>
      </section>

      <section
        aria-labelledby="manuscript-heading"
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="manuscript-heading" className="text-lg font-bold">
          原稿用紙プレビュー（400字詰め・目安）
        </h2>
        <p className="mt-2 text-sm text-sakura-muted">
          段落の最初は1マス空ける計算で、最初の400字を表示します。学校や出版社でルールが違う場合があります。
        </p>
        <div className="mt-4 flex flex-wrap gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setShowManuscript((value) => !value)}
            className="min-h-11 rounded-xl border border-sakura-primary bg-sakura-surface px-5 py-2.5 font-bold text-sakura-primary transition hover:bg-sakura-soft"
          >
            {showManuscript ? "プレビューを閉じる" : "プレビューを表示"}
          </button>
          {showManuscript ? (
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-11 rounded-xl border border-sakura-border bg-sakura-surface px-5 py-2.5 font-bold text-sakura-text transition hover:bg-sakura-soft"
            >
              印刷する
            </button>
          ) : null}
        </div>
        {showManuscript ? (
          <div
            aria-label="原稿用紙プレビュー"
            className="mt-4 overflow-x-auto rounded-2xl border border-sakura-border bg-sakura-soft p-4"
          >
            <div className="mx-auto flex w-max flex-row-reverse">
              {Array.from({ length: 20 }, (_, column) => (
                <div key={column} className="flex flex-col">
                  {Array.from({ length: 20 }, (_, row) => {
                    const index = column * 20 + row;
                    const char = manuscriptPreview[index];
                    return (
                      <span
                        key={row}
                        className="flex h-7 w-7 items-center justify-center overflow-hidden border border-sakura-border bg-sakura-surface text-sm text-sakura-text"
                      >
                        {char === "\n" ? "" : (char ?? "")}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>


      <section
        aria-labelledby="reconcile-heading"
        className="mt-4 rounded-[20px] border border-sakura-border bg-sakura-surface p-4 shadow-[0_2px_12px_rgba(85,70,165,0.06)] sm:p-5"
      >
        <h2 id="reconcile-heading" className="text-lg font-bold">
          なぜサイトやアプリで数が違うのか
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
          <li>
            空白・改行を含めるかどうかで変わります。この文章では空白・改行が{" "}
            <strong className="tabular-nums">{fmt(stats.whitespace)}</strong>{" "}
            文字あるため、含めると {fmt(stats.codePoints)} 文字、除くと{" "}
            {fmt(stats.codePointsNoWhitespace)} 文字です。
          </li>
          <li>
            絵文字の数え方が違います。見た目の数は{" "}
            <strong className="tabular-nums">{fmt(stats.graphemes)}</strong>{" "}
            文字ですが、絵文字を部品ごとに数える方式では{" "}
            {fmt(stats.codePoints)} 文字、UTF-16方式では {fmt(stats.utf16Units)}{" "}
            単位になります。
          </li>
          <li>
            半角を0.5文字とする提出先では{" "}
            <strong className="tabular-nums">{fmt(stats.halfWidthAsHalf)}</strong>{" "}
            文字換算になります（全角{fmt(stats.fullWidth)}・半角
            {fmt(stats.halfWidth)}）。
          </li>
          <li>
            Xでは日本語と絵文字が2、リンクが23で計算されるため、この文章は{" "}
            <strong className="tabular-nums">{fmt(stats.xWeighted)}</strong>{" "}
            / 280 です。
          </li>
          <li>
            改行を2バイト（CRLF）で数えるツールでは、バイト数が行数ぶん多く表示されます。このサイトのUTF-8は{" "}
            {fmt(stats.bytes)} バイトです。
          </li>
        </ul>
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
