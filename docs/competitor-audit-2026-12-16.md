# Competitor audit — main counter topic (16 Dec 2026)

Live audit by actually using each competitor tool with the same inputs.
Research only; no sign-up, payment or personal data submitted.

## SERP caveat

A true Japan SERP could not be obtained: Google rewrote `hl=ja&gl=jp`
to a personalised Brazil result set. Positions below are therefore
personalised/Brazil, **not** Japan rankings. The same 9 direct
Japanese tools ranked for both 「文字数カウント」 and
「文字数カウンター」, so those 9 were audited.

## Test inputs

- A: `こんにちは、世界！[newline]これはテストです。`
  Our counts: 19 code points, 18 without whitespace, 19 graphemes,
  6 words, 55 UTF-8 bytes, 2 lines.
- B: `ひらがな カタカナ 漢字 ABC 123[full-width space]👨‍👩‍👧‍👦👍🏽`
  Our counts: 30 code points, 25 without whitespace, 23 graphemes,
  36 UTF-16 units, 8 words, 76 UTF-8 bytes.

Key finding: most competitors do **not** count B as 23. They count
code points (30) or UTF-16 units (36), so emoji inflate the count
with no explanation. Only Saruwaka and CharacterCalculator were
grapheme-correct (23) in this audit.

## Competitors audited (verified by use)

| Site                              | A                          | B   | Notable features                                                                                                                        | Weak points found                                                                                    |
| --------------------------------- | -------------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Sundry Street (sundryst.com)      | 19                         | 30  | Manuscript sheets, bytes in 5 encodings, reading/speech time, convert menu, definitions                                                 | Ad gate/popups, Reset did not clear in test, emoji = code points, UTF-8 bytes 56 for A (counts CRLF) |
| SleepCows (counter.sleepcows.com) | 18                         | 30  | Minimal, fast, help page explains emoji/variant kanji                                                                                   | Almost no features, Reset did not clear in test, definitions only on help page                       |
| LUFT (luft.co.jp)                 | 19                         | 30  | Richest: goal, script breakdown + ratios, custom exclude rules, word tracker, NG checks, dark mode, half-width = 0.5, manuscript, bytes | Dense/cluttered, confusing punctuation labels, emoji counted as 6, ads                               |
| gacco (gacco.org)                 | 18                         | 31  | Simple, select-all                                                                                                                      | UTF-16 minus spaces (emoji inflate badly), no toggles/definitions                                    |
| moji.onl.jp                       | 19                         | 30  | Manuscript, paragraphs, sentences                                                                                                       | Not real-time (button press), "words" = space chunks, placeholder looks like real text               |
| SchIT (sp.schit.net)              | 19                         | 36  | Modern: file upload, compare, TXT/CSV export, history, goal, script breakdown, reading time                                             | UTF-16 (36), compare discarded main text, reading time rounded to 1 min                              |
| Shirokuma (shirokuma-systems.com) | 18                         | 36  | Limit checker with over-limit highlight, half-width 0.5 option                                                                          | UTF-16 inflation, no definitions, few metrics                                                        |
| Saruwaka (saruwakakun.com)        | 19                         | 23  | Grapheme-correct emoji, HTML-tag exclude toggle                                                                                         | Few metrics (no bytes/script/manuscript), results below fold                                         |
| CharacterCalculator (/ja/)        | 23 graphemes on B, 19 on A | 23  | Grapheme-correct, upload, settings, keyword density, social-limit list (claim)                                                          | Byte figure unexplained (not UTF-8), Japanese keyword segmentation splits hiragana into single chars |

Mobile layout of competitors was not tested (desktop viewport only).
File upload/download presence was verified; a real file was not
exercised on competitor sites.

## Forum / user issues (user reports, paraphrased)

1. **Do spaces and line breaks count?** Most recurring. Students ask
   whether Word report line-break blanks, paragraph indents and
   spaces count toward limits; answers differ by teacher.
   (Yahoo!知恵袋, e.g. detail.chiebukuro.yahoo.co.jp/qa/question_detail/q12262716182)
2. **Manuscript paper blanks** — whether empty cells, paragraph
   indents, line-end punctuation and 400-character sheets count.
   (Yahoo!知恵袋 / 教えて!goo)
3. **Emoji / X mismatch** — emoji counting as 2 on X, family and
   skin-tone emoji differing between tools, URLs counting as 23.
   (Yahoo!知恵袋, note, X-help explainers)
4. **Entry-sheet indentation disappears** — pasting into web ES
   forms collapses leading full-width space and line breaks, so
   users fear both the count and manners break. (Yahoo!知恵袋)
5. **Full-width vs half-width** — whether half-width kana and
   alphanumerics count as 1 or 0.5. (Yahoo!知恵袋)

Reddit / Quora Japanese / はてな gave no stronger Japanese threads
in these searches.

## Gap decisions for our main counter

Implemented in this topic (see commit history):

- Real-time count; total / without-whitespace / grapheme shown
  together with plain definitions (already in baseline).
- Grapheme-correct emoji **plus** code-point and UTF-16 counts side
  by side, with a "why counts differ" methodology note — nobody in
  the audit explains the disagreement.
- Manuscript conversion: 400字詰め原稿用紙 sheets + remaining cells
  (labelled as a guide; rules vary by school/publisher).
- Reading time and speech time estimates with stated assumptions.
- Half-width = 0.5 conversion count.
- Script breakdown with ratios, average characters per line,
  longest sentence length.
- Custom exclude rules: emoji, punctuation/symbols, HTML tags
  (on top of whitespace/line-break options).
- Word occurrence tracker and frequent-words list using Japanese
  word segmentation (not space splitting).
- File open (.txt, read locally in the browser) and statistics
  CSV export, alongside existing copy/clear-undo/.txt download.
- Dark mode toggle (light Sakura remains the default).
- Mobile sticky count bar.

Deliberately **not** implemented, with reasons:

- History/autosave of user text — PRD privacy rule: user text is
  never stored (no localStorage). In-session undo covers accidents.
- X/Instagram/social preset limits — PRD: platform presets only
  with verified current official rules. That verification belongs
  to the later social-counter topic, not invented here.
- Shift_JIS/EUC-JP byte counts — needs a verified encoding table;
  UTF-8 and UTF-16 are shown and labelled. Revisit in byte-counter
  topic.
- Compare mode, keyword-density page, NG/prohibited-word check,
  convert/summarise tools, manuscript editor — separate topics in
  the PRD page inventory, built one by one later, not bolted onto
  the main counter.
- Variant-kanji （異体字） counting — classification rules need
  their own verification pass.
