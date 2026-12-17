# Competitor audit — 17 Dec 2026 (Max's top-competitor list)

Live audit by actually using each tool. Research only.
Test A: `こんにちは、世界！` + line break + `これはテストです。`
(reference: 19 code points, 18 excl. whitespace, 19 graphemes, 6 words, 55 UTF-8 bytes, 2 lines)
Test B: `ひらがな カタカナ 漢字 ABC 123[U+3000]👨‍👩‍👧‍👦👍🏽`
(reference: 30 code points, 25 excl. whitespace, 23 graphemes, 36 UTF-16 units, 8 words, 76 UTF-8 bytes)

## SERP for 文字数 カウント

Not a confirmed Japan ranking: Google rewrote hl=ja/gl=jp to a
personalised non-Japan SERP. Page 1 had 9 organic results + AI Overview:
1 Sundryst, 2 sleepcows, 3 LUFT, 4 moji.onl, 5 gacco,
6 shirokuma-tool.com, 7 devroom, 8 moji-count.com (JIKAZOO), 9 Engram.
schit.net and saruwakakun.com were not on page 1 (page 2 not checked).

## Headline counts A / B and emoji basis

| Site | A | B | Basis | Real-time |
| --- | --- | --- | --- | --- |
| Sundryst | 19 | 30 | code points | yes (toggleable) |
| sleepcows | 18 | 30 (25 excl. ws) | code points | yes |
| LUFT | 19 | 30 | code points | yes |
| moji.onl | 19 | 30 | code points | no, button |
| gacco | 18 | 31 | UTF-16 excl. ws | yes |
| schit | 19 | 36 | UTF-16 | yes |
| saruwakakun | 19 | 23 | grapheme-correct | yes |
| moji-count.com | 19 | 36 | UTF-16 | yes |
| Ours | 19 | 30 / 25 / 23 / 36 | all bases shown | yes |

Only saruwakakun and our site show the grapheme count (23).
gacco/schit/moji-count silently inflate emoji via UTF-16;
Sundryst/sleepcows/LUFT/moji.onl use code points.

## Per-competitor gaps (verified by live use unless marked claimed)

- Sundryst (#1): manuscript editor with print + typesetting options,
  bytes in 5 encodings (UTF-8/16, Shift_JIS, EUC-JP, ISO-2022-JP),
  reading/speech time, definitions. Weak: rewarded-ad gate blocks
  first use, ad over results, UTF-8 for A = 56 (CRLF counts 2 bytes),
  copy has no feedback, summariser showed 0文字 bug and sends text
  to an API, no script breakdown/word count/limit/file/dark mode.
- sleepcows (#2): minimal/fast; legacy version has novel-site
  estimates （なろう 31 / ピクシブ 36 for B), UTF-8 bytes,
  selection-only count. Weak: reset button did NOT clear text
  (verified twice), "including whitespace" excludes line breaks,
  main version has almost no metrics.
- LUFT (#3): richest features — target/range checker, script
  breakdown + ratios, custom exclude rules, word tracker, NG words,
  dark mode, half-width=0.5, manuscript, multi-encoding bytes,
  click-number-to-copy. Weak: overwhelming density, emoji excluded
  from custom count by default unexplained, symbols double-count
  emoji parts, no grapheme count.
- moji.onl (#4): manuscript/paragraph/sentence counts. Weak: not
  real-time, placeholder looks like real input, word/paragraph
  labels wrong (counts lines), no copy/bytes/script/limit.
- gacco (#5): single whitespace-excluded number only. Weak: UTF-16
  basis unexplained, emoji inflate the only figure, no other metric.
- schit: compare mode, goal checker, file input (TXT/DOCX/PDF
  claimed), paste button, history. Weak: UTF-16 unexplained,
  compare starts empty (main text not carried), history auto-records
  without saving (privacy surprise), metric toggle inconsistency.
- saruwakakun: grapheme-correct emoji, HTML-tag exclude toggle
  verified. Weak: sparse — no copy/clear/bytes/words/script/limit.
- moji-count.com (#8, new): exclusion checkboxes + half-width=0.5
  verified (B = 28 with ws excluded + 0.5). Weak: UTF-16 headline
  unexplained, very large ad above tool, sparse metrics.

## Forum user problems (user reports, not tested facts)

1. Word vs counter sites disagree — recurring, Yahoo!知恵袋
   (q11320875336).
2. Do spaces/line breaks count toward limits? — very recurring,
   知恵袋 threads 2011–2022.
3. Manuscript paper: blank cells, 字下げ indent, line-end
   punctuation — recurring, 知恵袋/note.
4. X counts emoji/CJK as 2 — why? — recurring, 知恵袋
   (q14232078404); English Reddit weighted-count threads exist.
5. Entry sheets: indent spaces auto-deleted on paste, line breaks
   vs 300–400字 limits — very recurring 2010–2026, 知恵袋
   (q11221321101).
6. Full-width vs half-width 0.5 convention — recurring, 知恵袋/note.
7. note.com: many counting-method posts. Reddit: thin for Japanese
   problems. Quora: no useful Japanese threads found. 教えて!goo /
   はてな: only generic/old results. Stated plainly, not invented.

## Gap list vs our site

### (a) Competitors have, we lack (priority order)
1. Platform-specific counts: X weighted length (emoji/CJK = 2,
   remaining-280 meter) and novel-site estimates （なろう/ピクシブ).
   Matches forum problem 4; no competitor does X properly.
2. Manuscript-paper visual editor with print + typesetting options
   (Sundryst). We only give sheet count.
3. Compare mode (schit; ours should carry main text, theirs doesn't).
4. Selection-only count (sleepcows legacy). Small and cheap.
5. Paste-from-clipboard button, click-number-to-copy, metric
   visibility toggles, target-range (min–max) checker, DOCX/PDF
   file input (claimed), extra byte encodings
   (Shift_JIS/EUC-JP/ISO-2022-JP), opt-in history only.
   Not adopting: AI summarise (sends text to API, breaks privacy
   stance), English UI (PRD Japanese-only), auto-history.

### (b) Competitor weaknesses we already beat
Emoji-basis chaos (we show 23/30/36 together with methodology),
broken reset, misleading whitespace labels, button-required
counting, ad gates/ads over tool, single unexplained number,
auto-history, compare-starts-empty, overwhelming density, word
counts without Japanese segmentation (we give 6/8 via
Intl.Segmenter), no ads/signup, text stays in browser.

### (c) Forum problems nobody solves well (opportunities)
1. Entry-sheet preset checker: indent auto-deletion simulation,
   line-break counting on/off, 300/400字 presets.
2. X weighted count + explanation + remaining meter.
3. Manuscript rules explainer + cell-accurate count (blank cells,
   字下げ, line-end 。) beyond sheet estimate.
4. Interactive reconciliation: "Word says X, this site says Y,
   because…" (spaces, breaks, emoji basis, CRLF bytes).
5. Half-width 0.5 with clear rounding rules for odd counts.
