# PRD — Japanese Character Counter / 文字数カウンター

Complete Product, Development, SEO, Programmatic SEO aur Cloudflare Pages Specification
Document Version: 2.1
Date: 13 November 2026
Status: Antigravity implementation ke liye master specification
Website Language: Sirf Japanese (日本語)
Technology: Next.js + TypeScript + Tailwind CSS
Hosting: Cloudflare Pages
Working Product Name: Moji-Suu Counter / 文字数カウンター — final brand owner confirm karega

## 0. Antigravity ke liye sab se important instructions

Is PRD.md ko project ka single source of truth samjha jaye. Is document ko sirf read karke homepage mockup generate na karein. Complete functional website build karein.

Sab se pehle existing repository inspect karein. Existing useful code ko bina wajah delete ya rewrite na karein.
Is PRD ke tamam requirements ko implementation checklist mein convert karein.
Website ka visible content, UI, navigation, labels, buttons, FAQs, metadata aur editorial content sirf Japanese language mein hoga.
English language version, /en/ routes, English language switcher, bilingual hreflang ya English UI bilkul create na karein.
Development stack Next.js App Router + TypeScript + Tailwind CSS hoga.
Hosting Cloudflare Pages hogi. Is project ke liye Next.js ka static export use karein, kyun ke MVP browser-side tool aur pre-rendered content pages par based hai.
User ka entered text browser ke bahar transmit, log, store, analytics mein capture, URL mein add ya third-party ko send nahi hona chahiye.
Koi feature sirf visual decoration na ho. Har button, option, tool, navigation item aur action actually work kare.
Competitor audit se identify kiye gaye gaps ko product backlog aur feature requirements mein map karein. Kisi competitor feature ko verify kiye baghair unke bare mein false claim na karein.
Koi fake reviews, ratings, company details, contact email, testimonials, usage numbers, search volume, keyword difficulty, awards, author credentials ya privacy claims invent na karein.
SEO ke liye mass-generated thin pages na banayein. Programmatic SEO ka har indexable URL unique search intent aur real user value provide kare.
Har phase ke baad tests run karein. Errors ko hide ya ignore na karein.
Agar kisi requirement ko technically implement nahi kar sakte, usay silently skip na karein. Reason, impact aur alternative report karein.
Final domain aur contact email owner se confirm hone tak placeholders development mein rahenge; production mein placeholders allowed nahi.

### Final handover mein lazmi deliverables

- PRD requirements ke against completed/incomplete checklist.
- Final folder/file structure.
- Local setup commands.
- Lint, type-check, unit test, E2E test aur build results.
- Cloudflare Pages build configuration.
- Domain/DNS/HTTPS deployment guide.
- SEO implementation report.
- Programmatic SEO URL inventory aur index/noindex decision.
- Sitemap, robots, canonical aur metadata verification.
- Performance aur accessibility test report.
- Known limitations aur post-launch backlog.
- Owner ke pending inputs ki list.

## 1. Product vision aur positioning

Ek professional Japanese-only online 文字数カウンター build karna hai jo Japanese text ko accurately analyze kare aur Japanese users ke writing workflows ko support kare.

Visitor website open kare, text paste/type kare aur real-time mein useful metrics dekh sake. Product sirf basic character count tak limited na ho. Is mein Japanese character counting, Unicode-aware visible character count, word segmentation, byte count, line/paragraph/sentence count, writing-limit helpers, text utilities aur detailed explanations hon.

### Core promise

日本語に最適化された文字数カウンター
Input ke saath instant live statistics.
Character, grapheme, word, line, paragraph, sentence aur UTF-8 byte metrics.
Transparent counting definitions.
Browser ke andar local processing.
Mobile-first responsive experience.
Fast static pages aur strong technical SEO.
Original Japanese educational content.
Useful tools jo competitor ke obvious gaps ko address karein.

### Product positioning

Japanese users ko ek clean, reliable aur easy-to-understand writing utility dena. Product claims factual hon. "日本一", "No.1", "完全に正確", "絶対安全" jese claims evidence ke baghair use na karein.

## 2. Business aur product goals

### 2.1 Primary goals

- Japanese users ke liye high-quality character counting tool.
- Competitor sites ke useful baseline features cover karna.
- Competitors ke inspection mein unclear, incomplete ya less-developed areas ko differentiated features se address karna.
- Japanese search intent ke liye complete on-page aur technical SEO.
- Programmatic SEO ka scalable lekin quality-controlled framework.
- Cloudflare Pages par reliable, low-maintenance deployment.
- User privacy aur accessibility ko product ke core ka hissa banana.
- Launch ke baad real user data se product roadmap improve karna.

### 2.2 MVP success criteria

MVP complete tab mana jayega jab: - Main counter real-time kaam kare. - Japanese Unicode, emoji, whitespace aur line-break tests pass hon. - Character count aur visible grapheme count alag clearly samjhaye gaye hon. - UTF-8 bytes sahi calculate hon. - Japanese word segmentation ka method aur limitation visible ho. - Copy, clear, download aur settings actions work karein. - Mobile aur desktop par horizontal overflow na ho. - Har public page Japanese mein ho. - SEO pages static HTML mein render hon. - Unique metadata, canonical, sitemap, robots, structured data aur internal linking implement hon. - Programmatic pages quality gate pass karein. - Production Cloudflare Pages deployment verify ho. - User ka text network request/storage mein na jaye. - No critical accessibility, security, functional ya SEO defects.

Traffic, ranking, revenue ya indexing ki guarantee PRD ka hissa nahi. Baseline launch ke baad actual data se set hogi.

## 3. Target audience aur user personas

### Primary audience

Japanese students: essays, reports, assignments, applications.
Japanese writers, editors aur bloggers.
Japanese website/content creators.
Business users: email, descriptions, proposals, product copy.
Applicants jo character-limited forms fill karte hain.
Social media users.
Japanese language learners jo Japanese text analyze karte hain.

### Secondary audience

Developers jo UTF-8 bytes check karte hain.
SEO practitioners jo Japanese title/description length dekhte hain.
Users jo full-width/half-width aur kana/kanji statistics chahte hain.

### Core user stories

Main Japanese text paste karun aur foran count dekhun.
Spaces ke saath aur baghair character count compare karun.
Emoji aur combined characters ko visible grapheme clusters mein dekhun.
Japanese word count dekhun.
UTF-8 byte count dekhun.
Lines, paragraphs aur sentences dekhun.
Hiragana, Katakana, Kanji aur Latin characters ka breakdown dekhun.
Full-width aur half-width characters identify karun.
Copy/download/clear karun.
Text ko platform ya form ki limit ke against check karun.
Counting method samajh sakun.
Tool mobile par smoothly use kar sakun.
Bina account aur text upload kiye tool use kar sakun.

## 4. Technology architecture — mandatory stack

### 4.1 Required stack

Layer Required technology

Framework Next.js App Router Language TypeScript strict mode Styling Tailwind CSS UI React components Rendering Static generation / Static export Testing Vitest + React Testing Library + Playwright Lint/format ESLint + Prettier Hosting Cloudflare Pages Source control Git + GitHub

Next.js ka current stable compatible version use karein. Dependencies ko lockfile mein pin karein. TypeScript strict: true enable ho.

### 4.2 Cloudflare Pages compatibility decision

Is MVP ke liye output: "export" use hoga. Build ke baad Next.js static website out/ folder mein generate karega.

Required configuration concept:

```ts
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

Cloudflare Pages settings: - Framework preset: Next.js (Static HTML Export) - Build command: npx next build - Build output directory: out - Production branch: main

Static export ki limitations ko respect karein: - Server-side runtime, API routes, middleware, ISR, server actions, dynamic server behavior aur server-only redirects par depend na karein. - Dynamic programmatic pages build time par generate hon. - SEO metadata build time par generate ho. - Sitemap aur robots static files ke taur par generate hon. - Image optimization ke liye default Next.js image optimizer use na karein; unoptimized ya suitable static asset workflow use karein. - Runtime par server-dependent functionality MVP ka hissa nahi.

Agar future mein SSR/API/server actions ki zaroorat ho to architecture decision dobara review hoga. Cloudflare Pages static export aur Cloudflare Workers par full-stack Next.js deployment ko mix na karein.

### 4.3 Package scripts

Expected scripts: - dev - build - start (local Next server testing ke liye, production Pages runtime nahi) - lint - typecheck - test - test:watch - test:e2e - format - format:check

build must generate out/. npm run build ke baad out/index.html aur expected route HTML files verify karein.

### 4.4 Suggested project structure

```text
/
├── public/
│   ├── favicon.ico
│   ├── icon.svg
│   ├── apple-touch-icon.png
│   ├── og/
│   │   └── default-ja.png
│   ├── fonts/
│   ├── _headers
│   ├── _redirects
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   ├── about/page.tsx
│   │   ├── privacy/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── guide/page.tsx
│   │   ├── word-counter/page.tsx
│   │   ├── byte-counter/page.tsx
│   │   ├── social-character-counter/page.tsx
│   │   ├── title-counter/page.tsx
│   │   ├── description-counter/page.tsx
│   │   ├── manuscript-counter/page.tsx
│   │   ├── hiragana-counter/page.tsx
│   │   ├── katakana-counter/page.tsx
│   │   ├── kanji-counter/page.tsx
│   │   ├── fullwidth-halfwidth-counter/page.tsx
│   │   ├── character-limit-guides/
│   │   └── use-cases/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Footer.tsx
│   │   ├── MainCounter.tsx
│   │   ├── TextEditor.tsx
│   │   ├── StatGrid.tsx
│   │   ├── StatCard.tsx
│   │   ├── CounterOptions.tsx
│   │   ├── CopyButton.tsx
│   │   ├── DownloadButton.tsx
│   │   ├── ClearButton.tsx
│   │   ├── CharacterLimitMeter.tsx
│   │   ├── RelatedTools.tsx
│   │   ├── Breadcrumbs.tsx
│   │   ├── FAQSection.tsx
│   │   ├── TableOfContents.tsx
│   │   └── JsonLd.tsx
│   ├── lib/
│   │   ├── counting/
│   │   │   ├── characters.ts
│   │   │   ├── graphemes.ts
│   │   │   ├── words.ts
│   │   │   ├── bytes.ts
│   │   │   ├── lines.ts
│   │   │   ├── paragraphs.ts
│   │   │   ├── sentences.ts
│   │   │   ├── japanese-script.ts
│   │   │   └── width-analysis.ts
│   │   ├── seo/
│   │   │   ├── metadata.ts
│   │   │   ├── structured-data.ts
│   │   │   ├── sitemap-data.ts
│   │   │   └── internal-links.ts
│   │   ├── content/
│   │   │   ├── programmatic-pages.ts
│   │   │   ├── keyword-map.ts
│   │   │   └── content-validation.ts
│   │   └── utils/
│   ├── content/
│   │   ├── guides/
│   │   ├── tools/
│   │   ├── use-cases/
│   │   └── limits/
│   └── types/
├── tests/
│   ├── unit/
│   ├── components/
│   └── e2e/
├── scripts/
│   ├── validate-content.ts
│   ├── validate-seo.ts
│   ├── generate-sitemap.ts
│   └── check-internal-links.ts
├── next.config.ts
├── tailwind.config.ts (agar installed version mein required ho)
├── tsconfig.json
├── package.json
├── README.md
└── PRD.md
```

Structure ko implementation ke hisaab se adjust kiya ja sakta hai, lekin logic, content, SEO aur UI responsibilities separate rehni chahiye.

## 5. Website language aur localization rules

Website ki only language Japanese hogi.
html lang="ja" required.
Koi English homepage, English route, language switcher ya English navigation nahi.
Code identifiers aur source code English mein ho sakte hain; user-facing interface Japanese mein hi ho.
Buttons, tooltips, errors, empty states, accessibility labels, FAQs, legal pages aur metadata Japanese mein hon.
Technical terms ke liye natural Japanese wording use karein; zaroorat par parentheses mein technical acronym explain karein.
Japanese copy native-level editorial review se guzre.
Domain aur product name English letters mein ho sakta hai, lekin UI Japanese-only rahe.
Hreflang alternate language tags ki zaroorat nahi, kyun ke MVP mein sirf Japanese version hai.

## 6. Information architecture aur complete page inventory

### 6.1 Core pages — launch requirement

Page Suggested URL Purpose

Main counter / Primary Japanese character counter

About /about/ Product purpose aur methodology

Privacy /privacy/ Actual privacy practices

Contact /contact/ Real contact method

Counting guide /guide/ Character counting education

Word counter /word-counter/ Japanese word segmentation

Byte counter /byte-counter/ UTF-8 bytes

Social character /social-character-counter/ Platform limit counter workflow, verified limits only

Title counter /title-counter/ Japanese SEO title analysis

Meta description /description-counter/ Description length and counter preview

Manuscript counter /manuscript-counter/ Japanese manuscript paper style count, documented rules

Hiragana counter /hiragana-counter/ Hiragana analysis

Katakana counter /katakana-counter/ Katakana analysis

Kanji counter /kanji-counter/ Kanji count, documented character classification

Full/half-width counter /fullwidth-halfwidth-counter/ Width analysis

404 /404/ output Helpful not-found page

Feature pages launch tabhi hon jab feature fully implemented aur tested ho. Empty/placeholder pages publish nahi karni.

### 6.2 Supporting SEO content pages

Unique user intent ke mutabiq: - 文字数の数え方 - 文字数とバイト数の違い - Unicodeと絵文字の文字数 - 日本語の単語数の数え方 - 全角と半角の違い - 原稿用紙の文字数の数え方 - 改行・空白を含めた文字数 - SEOタイトルの文字数を確認する方法 - メタディスクリプションの文字数を確認する方法

Har guide page mein original Japanese explanation, tested examples, relevant calculator links, table of contents aur FAQ hon.

### 6.3 Navigation

Header: - ロゴ / サイト名 - 文字数カウンター - 便利ツール (accessible dropdown or menu) - 使い方・ガイド - サイトについて

Footer: - Main counter - All tools - Guides - About - Privacy - Contact - Copyright year

Mobile menu keyboard/touch accessible ho. No empty links.

## 7. Main counter — detailed functional specification

### 7.1 Text editor

Large multiline textarea.
Japanese placeholder.
Real-time update on input/paste.
Supports keyboard editing, selection, cut/paste and multiline text.
Empty initial state; all metrics zero.
Original text exactly preserve ho.
Input ko trim, normalize, translate, rewrite ya autocorrect na karein.
Arbitrary small max length impose na karein.
No localStorage/sessionStorage/cookie persistence.
No network transmission.
Long text par responsive rahe.

### 7.2 Required metrics

Primary metrics: 1. 文字数（Unicodeコードポイント） 2. 空白を除いた文字数 3. 表示上の文字数（書記素クラスター） 4. 単語数 5. UTF-8バイト数

Advanced metrics: 6. 行数 7. 段落数 8. 文数（推定） 9. Hiragana count 10. Katakana count 11. Kanji count 12. Latin alphabet count 13. Numeric character count 14. Full-width / half-width counts 15. Punctuation count 16. Whitespace count

### 7.3 Counting definitions and algorithms

#### Code point count

Array.from(text).length ya equivalent Unicode code point iteration. JavaScript text.length ko definitive visible character count na banayein, kyun ke woh UTF-16 code units count karta hai.

#### Whitespace-excluded count

Unicode-aware whitespace removal. ASCII spaces ke ilawa tabs, full-width spaces aur applicable Unicode whitespace handle karein. UI mein rule explain ho.

#### Grapheme cluster count

Intl.Segmenter("ja", { granularity: "grapheme" }) use karein. Ye user-perceived character ke qareeb hai, lekin font/rendering aur Unicode versions ki wajah se differences possible hain. Isay absolute visual truth claim na karein.

#### Japanese word count

Intl.Segmenter("ja", { granularity: "word" }) aur isWordLike === true use karein, jahan supported ho. Japanese text mein words ke darmiyan spaces lazmi nahi hotay. Simple whitespace split allowed nahi. Fallback clearly documented ho aur result ko approximation label karein.

#### English/mixed text

Locale Japanese hi rahega, lekin mixed Latin runs ko reasonable word segmentation se count karein. Methodology help text mein explain karein.

#### UTF-8 bytes

new TextEncoder().encode(text).length. .length ko bytes ke liye use na karein.

#### Lines

Empty input = 0. Non-empty input ke liye text.split(/\r\n|\r|\n/).length. Trailing newline ek final empty line add karta hai; is convention ko explain aur test karein.

#### Paragraphs

One or more blank lines se separated non-empty blocks count karein. Whitespace-only paragraphs ke behavior ko define aur test karein.

#### Sentences

Intl.Segmenter sentence granularity jahan supported ho. Abbreviations, ellipses aur Japanese punctuation ke edge cases ki wajah se estimate label karein.

#### Japanese script analysis

Unicode properties / carefully tested ranges use karein: - Hiragana. - Katakana. - CJK ideographs / Kanji. - Latin letters. - Numbers. - Punctuation. - Symbols. Kanji classification mein compatibility ideographs aur iteration marks ke inclusion/exclusion ko explicitly define karein. Japanese text ke har CJK character ko blindly Kanji label na karein; methodology note show karein.

#### Full-width / half-width analysis

Unicode ranges aur normalization knowledge ke saath count karein, lekin original input normalize na karein. Ambiguous punctuation/symbol categories ki methodology document karein.

### 7.4 Counting options

空白を含める / 除外する
改行を含める / 除外する (relevant metrics ke liye)
詳細統計を表示 / 非表示
Count definition help popovers. Primary character metric ka meaning setting se silently change na ho.

### 7.5 Actions

クリア
テキストをコピー
.txt形式でダウンロード
必要に応じて全選択
Clipboard failure par helpful Japanese message.
Download filename safe fixed default ho, user text se filename generate na ho.
Native paste behavior; page load par clipboard read permission request na ho.

### 7.6 Character limit meter

User optional character limit enter kar sake: - Numeric limit input. - Remaining characters. - Over-limit state. - Progress bar / text status. - Include/exclude whitespace setting explicitly linked ho. - Limit calculation metric clearly label ho. - No fake preset values.

### 7.7 Text safety and performance

User input plain text hi rahe.
No HTML rendering.
No third-party APIs.
Primary metrics responsive.
Secondary analysis optimize only if needed.
Large input test; no freeze.
Web Worker only if profiling shows a genuine need.

## 8. Feature requirements — competitor gap closure aur differentiation

Competitor audit ke basis par product ko sirf basic counter se aage le jana hai. Ye requirements product opportunity targets hain; kisi specific competitor ke bare mein unverified absolute claim nahi.

### Must-have feature parity

Live counter.
Japanese text support.
Count with/without spaces.
Word count.
Line count.
UTF-8 byte count.
Clear/copy/download.
Responsive design.
How-to explanations.
FAQ.
About/privacy/contact.
Good metadata and indexable content.

### Differentiating features

Code point aur grapheme cluster separate.
Japanese word segmentation with transparent caveat.
Emoji / ZWJ sequence awareness.
Hiragana/Katakana/Kanji breakdown.
Full-width/half-width breakdown.
Character-limit meter.
SEO title/meta description preview.
Japanese manuscript-style count.
Platform presets only with current official rule references.
Detailed Japanese counting guide.
Accessible keyboard-first UX.
Privacy-first local processing.
Tool-specific examples and methodology.
Content architecture with meaningful related links.

### Feature priority

P0 = launch blocker / core.
P1 = launch ke saath agar tested.
P2 = post-launch.

P0: - Main counter, code points, no-whitespace, grapheme, words, bytes, lines. - Clear/copy/download. - Japanese-only UI. - Mobile responsive. - Privacy behavior. - Core technical SEO.

P1: - Paragraph/sentence estimates. - Script and width breakdown. - Character limit meter. - Word/byte/title/description tools. - Full guides, FAQ, internal linking.

P2: - Social presets, manuscript formats, advanced analysis, additional specialized pages. Only ship if accuracy, content quality, and test coverage meet release gate.

## 9. UI/UX and design system

### Visual direction — Sakura aesthetic (approved design direction)

Website ka primary visual style Sakura aesthetic hoga: Japanese sakura se inspired, soft, welcoming, modern aur premium. Design minimalist rahe, lekin plain ya boring na lage. Sakura theme ko poori website mein consistent design system ke taur par apply karein; har page par alag random colors use na karein.

#### Color palette

Neeche diye gaye colors design tokens / CSS variables mein define karein. Colors ko components mein hard-code karne ke bajaye centralized theme tokens se use karein.

| Token | Color | Hex | Usage |
|---|---|---|---|
| Background | Warm Sakura White | #FDF7F5 | Main page background |
| Surface | Pure White | #FFFFFF | Editor, cards, panels |
| Primary | Soft Indigo Purple | #5546A5 | Primary buttons, links, active states |
| Primary Hover | Deep Indigo | #44368F | Hover / pressed states |
| Accent | Sakura Pink | #F28B82 | Small highlights, icons, progress accents |
| Soft Accent | Pale Sakura | #FCE8E6 | Subtle tinted panels and selected states |
| Text | Deep Charcoal | #25243A | Main headings and body text |
| Muted Text | Muted Mauve Grey | #777384 | Secondary labels and helper text |
| Border | Soft Lavender Grey | #E5E0EC | Card and input borders |
| Success | Accessible Green | #287A55 | Success feedback (copy complete etc.) |
| Error | Accessible Red | #B42318 | Validation and error feedback |

Color contrast WCAG 2.2 AA ke mutabiq verify karein. Sakura pink ko long body text ya low-contrast text ke liye use na karein. Text readability aur accessibility decorative color se zyada important hai.

#### Look and feel

Warm off-white background ke upar white cards/panels use karein.
Primary action buttons indigo-purple hon; Sakura pink sirf supporting accent ho.
Cards aur editor ke liye subtle border, soft shadow aur 12--20px ke consistent rounded corners use karein.
Spacious layout, generous whitespace aur clear visual hierarchy rakhein.
Japanese content ke liye Noto Sans JP ko preferred font stack mein rakhein; suitable Japanese system fallbacks bhi define karein.
Decorative sakura petals, blossom motifs ya gradients bohat subtle aur limited hon. Text editor, stats aur controls ke peeche distracting artwork na ho.
Main counter/editor first screen par prominent aur immediately usable ho.
Icons simple, consistent aur meaningfully labeled hon; icon-only controls ko accessible name dena lazmi hai.
Design professional utility product jaisa ho, landing-page marketing artwork jaisa nahi.
Fake reviews, fake ratings, fake trust badges, intrusive popups aur unnecessary animation bilkul nahi.

#### Interactive behavior and micro-interactions

Text type/paste karte hi character statistics real time update hon; UI flicker ya noticeable lag na ho.
Character limit meter smooth animate kare aur current count, maximum limit aur remaining characters ko text mein bhi show kare. Progress sirf color se communicate na ho.
Copy action par concise Japanese success feedback aur accessible status announcement show ho.
Clear action par accidental data loss se bachne ke liye undo ya confirmation behavior consider karein; clear control ko editor se visually alag rakhein.
Buttons, links, cards aur tabs ke hover, focus, active aur disabled states clearly designed hon. Keyboard focus visible ho.
Tool cards par subtle hover elevation/border transition ho; excessive movement, bouncing ya parallax effects avoid karein.
Optional dark mode add kiya ja sakta hai, lekin launch par Sakura light theme default ho. Dark mode mein contrast aur all components separately test hon.
prefers-reduced-motion respect karein; reduced motion enabled ho to non-essential transitions/animations disable ya minimize hon.
Responsive layout mein touch targets comfortable hon aur mobile editor use karna asaan ho.

#### Component styling rules

Header: clean white/off-white surface, compact Japanese navigation, clear brand mark.
Main editor: white card, visible border, generous padding, clear placeholder aur separate action row.
Statistics: consistent white/pale-lavender cards; important metric large and readable, label Japanese mein.
Primary CTA: indigo background with accessible white text; secondary actions outlined ya neutral.
Related tools: simple icon + Japanese title + short Japanese description wale cards.
Footer: minimal, readable aur Japanese-only navigation.

#### Language and localization constraint

Yeh visual direction English UI introduce karne ki permission nahi deta. Website ke tamam visible labels, buttons, navigation, tooltips, validation, status messages, FAQs aur content Japanese-only rahenge. Color token names aur source-code identifiers English ho sakte hain, lekin browser mein render hone wala user-facing text Japanese hona chahiye.

### Layout

Homepage order: 1. Header. 2. Japanese H1 and concise intro. 3. Main counter/editor. 4. Primary statistics. 5. Advanced statistics. 6. Character limit meter. 7. How to use. 8. Counting methodology. 9. Related tools. 10. Original helpful content. 11. FAQ. 12. Footer.

### Responsive widths

Test 320, 360, 375, 390, 768, 1024, 1280, 1440 pixels. No horizontal overflow. Mobile stats stack/grid appropriately. Buttons have touch-friendly hit areas. Navigation menu accessible. Long Japanese content has readable line length.

### Accessibility

Target WCAG 2.2 AA: - Semantic landmarks. - One H1 per page. - Correct heading hierarchy. - Explicit form labels. - Keyboard access. - Visible focus. - Sufficient contrast. - Status not conveyed by color alone. - Screen reader count labels. - Polite live announcements for action feedback, not every keystroke. - Reduced motion support. - Correct lang="ja". - Native controls preferred. - Zoom 200% without broken layout.

## 10. Complete SEO strategy

SEO is a core engineering requirement. Build a Japanese topical site, not only a tool homepage.

### 10.1 SEO objectives

Search engines can crawl and render every important page.
Every page targets a distinct, validated Japanese search intent.
Main tool and supporting pages provide real utility.
Site architecture communicates topical relevance.
Programmatic pages are useful, unique, and quality-controlled.
No thin, duplicate, doorway, or mass-produced pages.
Technical SEO is verified after build and deployment.

### 10.2 Keyword research and mapping

Keyword examples are hypotheses only; search volume and difficulty must be researched, not invented.

Main intent clusters: - 文字数カウント - 文字数カウンター - 文字数 チェック - 日本語 文字数 - 文字数 空白 含む - 文字数 改行 含む - 文字数 バイト数 違い - UTF-8 バイト数 - 日本語 単語数 カウント - 原稿用紙 文字数 - 全角 半角 カウント - ひらがな カタカナ カウント - 漢字 文字数 カウント - SEO タイトル 文字数 - メタディスクリプション 文字数 - SNS 文字数 カウント

For each keyword: - Search intent classify karein: tool / informational / comparison / how-to. - Primary URL assign karein. - Secondary related terms map karein. - SERP review manually karein. - Keyword cannibalization avoid karein. - Search volume/difficulty only verified tool data se record karein. - User ke liye useful nahi to page create na karein.

### 10.3 On-page SEO — every page checklist

Har indexable page par: - Unique Japanese title tag. - Unique meta description. - One descriptive H1. - H2/H3 hierarchy. - Primary topic title/H1/intro mein natural placement. - Related terms naturally in content. - Search intent ka complete answer. - Descriptive URL slug, stable and lowercase. - Canonical URL. - Internal links to relevant tools/guides. - Breadcrumbs where appropriate. - Relevant image alt text. - OG metadata. - Helpful FAQ if useful. - Visible author/reviewer information only if real. - Last reviewed date only after actual review. - No keyword stuffing. - No duplicate boilerplate descriptions. - No hidden text or deceptive SEO blocks.

Titles aur descriptions natural Japanese mein likhein. Arbitrary character-length formula ko rigid ranking rule na samjhein; SERP display truncation device/query ke mutabiq vary kar sakti hai. Preview helper mein recommended range ko guideline label karein, Google guarantee nahi.

### 10.4 Next.js metadata implementation

Next.js App Router Metadata API use karein: - Root metadataBase production domain se. - Each page ka own title, description. - alternates.canonical. - Open Graph metadata. - Twitter card metadata. - robots metadata as needed. - Static metadata exports for fixed pages. - generateMetadata only for build-time known data. - File-based metadata for favicon, OG image, robots and sitemap where compatible with static export.

Metadata source-of-truth ek central typed config/content registry mein ho. Page-specific values duplicate/hardcode na hon.

### 10.5 Technical SEO

#### Crawlability

Static HTML pre-rendered ho.
Main content JavaScript ke baghair HTML source mein available ho.
All important routes crawlable <a href> links se reachable hon.
No orphan pages.
No broken links.
No infinite URL spaces.
No hidden content dependent on interaction.
Tool JS fail ho to explanatory static content visible rahe.

#### Indexability

Public valuable pages indexable.
Privacy/contact pages can be indexable unless owner/legal preference says otherwise.
Internal utility states, search/filter/query variants, preview pages and duplicate routes noindex or excluded.
Staging/preview hostnames production index mein na aayen.
Production pages accidental noindex na hon.
Do not block pages in robots.txt if Google must see their noindex tag/header.

#### Canonical

Every indexable page self-canonical.
Absolute production URL.
One preferred host (apex OR www).
One trailing slash policy.
Duplicate query parameters canonicalize to clean page only when same content.
Never canonicalize all URLs to homepage.

#### Sitemap

Generate sitemap from central route/content registry.
Include only canonical, indexable, production URLs.
Exclude previews, drafts, noindex, duplicate and query URLs.
Include meaningful lastmod only when content materially updated.
Validate XML format and HTTP 200.
Add sitemap path to robots.txt.
Submit to Google Search Console and Bing Webmaster Tools.

#### Robots

robots.txt allows crawl of public assets and content.
Include actual sitemap URL.
Do not use robots.txt as deindex tool.
Preview deployment noindex handled separately.
Verify after Cloudflare deploy.

#### Redirects and URL consistency

HTTPS only.
Choose canonical hostname.
Redirect alternate host to canonical.
Redirect old URL only when it existed and replacement is relevant.
Avoid redirect chains and loops.
Static export does not support Next server redirects; use Cloudflare Pages _redirects or dashboard rules and test live.
Avoid changing URL slugs after indexing without reason.

#### 404 and soft 404

Custom Japanese 404 page.
Genuine 404 response from Pages.
Helpful links to homepage/tools.
No fake 200 status for unknown paths.
Remove dead sitemap URLs.

#### International SEO

Website only Japanese.
lang="ja".
No English locale pages or hreflang alternates.
Do not add fake x-default.
Japanese locale metadata and OG locale correct.

### 10.6 Structured data / Schema.org

Use JSON-LD only when it matches visible content: - WebSite for site identity. - WebPage for important pages. - SoftwareApplication only if appropriate and truthful. - BreadcrumbList if visible breadcrumbs exist. - Organization only if real organization details are supplied. - FAQPage only when currently supported/appropriate and visible FAQ exactly matches. - Article/BlogPosting only for actual editorial guides with real dates and authorship details. - HowTo only if page truly contains a step-by-step procedure and current search engine guidance supports it.

Never invent aggregateRating, reviews, author qualifications, organization address, price, app listings or user counts. Validate JSON-LD syntax and eligibility; rich results are not guaranteed.

### 10.7 Image SEO

Original logo and favicon.
Descriptive filenames.
Useful alt text for informative visuals.
Empty alt for decorative images.
Compressed WebP/AVIF where supported; SVG for simple icons.
Explicit width/height/aspect ratio.
Lazy-load below-fold images.
Do not lazy-load the LCP/hero image if it is genuinely critical.
OG image with Japanese brand/title.
No competitor screenshots/logos.
Avoid decorative stock images that add no value.

### 10.8 Internal linking and site architecture

Homepage links to all primary tools.
Each tool page links to relevant companion tools.
Guide articles link contextually to tools.
Related guide clusters link to one another.
Breadcrumbs for nested content.
Footer exposes important pages.
Use descriptive Japanese anchor text.
Avoid sitewide exact-match anchor spam.
Each indexable page reachable within a small number of clicks.
No orphan pages.

### 10.9 Content SEO and topical authority

Create original Japanese content based on tested product methodology: - Character counting guide. - Unicode and emoji guide. - Japanese word segmentation guide. - UTF-8 bytes guide. - Full-width vs half-width guide. - Manuscript paper rules guide. - SEO title/description guide. - Platform character limit guides only when official sources checked. - Practical use-case guides.

Each content brief must specify: - Target user and intent. - Primary/secondary query themes. - User problem. - Unique angle / original value. - Outline and headings. - Relevant tool CTA. - Internal links. - Sources and verification date for factual claims. - Japanese editor review. - Update criteria.

Do not write to an arbitrary word count. Cover the topic enough to satisfy user intent.

### 10.10 Off-page SEO / authority building

Publish genuinely useful free tools and guides.
Share in relevant Japanese writing, education, developer and creator communities only where allowed and genuinely helpful.
Seek editorial mentions from relevant sites; do not buy spam links.
No automated link farms, mass directory submissions or manipulative anchor campaigns.
Create original assets that can earn natural references (methodology, examples, free tool).
Monitor referring domains and toxic-looking link patterns; do not overreact to every low-quality link.
Build brand searches through product quality and useful distribution, not fake social proof.

### 10.11 Search Console and webmaster setup

After domain live: - Verify domain property in Google Search Console. - Submit sitemap. - Inspect homepage and important tool URLs. - Review Page Indexing report. - Review Core Web Vitals report when data available. - Review Manual Actions and Security Issues. - Monitor search queries, impressions, clicks, CTR and average position. - Configure Bing Webmaster Tools and submit sitemap. - Maintain a monthly SEO QA log. - Do not repeatedly request indexing for every minor edit.

## 11. Programmatic SEO — full strategy and safeguards

Programmatic SEO ka matlab structured data + reusable templates se useful pages create karna hai. Isay sirf keyword permutations generate karne ke liye use nahi karna.

### 11.1 Programmatic SEO goals

Related but distinct Japanese user intents cover karna.
Each page par genuinely useful calculator, examples, rules, and explanation dena.
Build-time static generation.
Central content data source.
Automated quality checks before route becomes indexable.
No duplicate/thin pages.

### 11.2 Programmatic page families

#### Family A — Use-case pages

Examples: - レポートの文字数を数える - 志望理由書の文字数を確認する - ブログ記事の文字数を数える - メール本文の文字数を確認する - 商品説明文の文字数を数える

Har page par use-case specific guidance, relevant counting options, sample text (original), practical limits only if verified, FAQ, and main counter CTA.

#### Family B — Writing format / manuscript pages

Examples: - 原稿用紙の文字数カウント - 400字詰め原稿用紙の換算 - 段落・改行を含む原稿文字数

Rules must be explained and verified. Different schools/publishers/forms may define rules differently; do not present one convention as universal.

#### Family C — Character type pages

Examples: - ひらがな文字数カウント - カタカナ文字数カウント - 漢字文字数カウント - 英数字カウント - 全角半角カウント

Each page must contain the actual relevant working analyzer, methodology, examples, edge cases and related links. No copy-only doorway page.

#### Family D — SEO writing pages

Examples: - SEOタイトル文字数カウンター - メタディスクリプション文字数カウンター - 検索結果スニペットの文字数確認

Do not claim a fixed Google title/description character limit. Explain that display width, device, query and rendering can vary. Tool should show character count and preview, not guarantee SERP display.

#### Family E — Platform character limit pages

Examples may include social services or publishing platforms only after: - Official current rules are checked. - Exact counting metric is understood. - Source URL and date verified. - Region/account/product differences documented. - Page has a working limit meter. - Owner accepts maintenance responsibility.

If official limit cannot be verified, do not publish numeric claim or indexable preset page. Show "official limit not verified" internally and keep route unpublished.

#### Family F — Comparison/explainer pages

Examples: - 文字数とバイト数の違い - Unicodeコードポイントと書記素クラスターの違い - 全角と半角の違い These should answer distinct informational intent with original diagrams/examples and links to relevant tool.

### 11.3 Programmatic page data schema

Each page record should contain typed fields similar to:

```ts
type ProgrammaticPage = {
  slug: string;
  title: string;
  description: string;
  h1: string;
  intent: string;
  primaryTopic: string;
  pageFamily: string;
  intro: string;
  sections: Array<{
    heading: string;
    body: string;
    examples?: Array<{ label: string; text: string; explanation: string }>;
  }>;
  faq?: Array<{ question: string; answer: string }>;
  relatedSlugs: string[];
  toolType?: string;
  limitValue?: number;
  limitSourceUrl?: string;
  limitVerifiedAt?: string;
  reviewerStatus: "draft" | "reviewed" | "approved";
  indexable: boolean;
  lastReviewedAt?: string;
};
```

Never populate fabricated values. Limit fields must be omitted unless verified.

### 11.4 Programmatic SEO template requirements

Every generated page must have: - Unique Japanese title. - Unique meta description. - Unique H1. - Intro written for exact use case. - Working relevant tool/preset, not just a text article. - Specific instructions and methodology. - Original example(s). - Relevant FAQ, not boilerplate duplicated everywhere. - Contextual internal links. - Canonical URL. - Breadcrumbs where appropriate. - Structured data only if eligible. - Reviewer approval before indexable. - Meaningful page-specific value beyond replacing a keyword in a template.

Template can share layout, but page body must be meaningfully distinct.

### 11.5 Programmatic SEO quality gate

A page may be indexable only if all conditions pass: 1. Search intent is distinct and validated. 2. Content is accurate and reviewed. 3. Tool/functionality works. 4. Page has original examples or methodology. 5. It is not a near-duplicate of another URL. 6. Internal links are relevant. 7. Metadata is unique. 8. No unverified platform rule or number. 9. Japanese language quality reviewed. 10. Owner/reviewer approves publication.

If any condition fails, keep it draft/noindex and out of sitemap.

### 11.6 Avoid scaled content abuse

Do not create hundreds/thousands of pages by swapping nouns.
Do not use AI to mass-generate near-identical copy.
Do not publish city/keyword permutations irrelevant to a Japanese character counter.
Do not create empty tag/category pages.
Do not publish pages with only a heading and same calculator.
Do not scrape competitors or search results.
Do not rephrase competitors as original content.
Do not create doorway pages that funnel users to the same generic page.
Consolidate overlapping search intent into one strong page.

### 11.7 Programmatic SEO build implementation

Keep approved page data in typed content files (TS/JSON/MDX).
Generate static routes at build time.
Use generateStaticParams for approved dynamic route records.
Use generateMetadata for build-time page-specific metadata.
Generate sitemap from the same approved route registry.
Draft/unapproved records excluded from export or kept noindex and excluded from sitemap.
Add scripts to detect duplicate title, description, H1, canonical, slug and body similarity.
Build must fail on missing metadata, invalid links, unapproved indexable records or duplicate slugs.
Build report lists all generated routes and their indexability.

## 12. Technical content model and editorial workflow

### Content status

Draft
Fact-checked
Japanese reviewed
SEO reviewed
Approved
Published
Needs update
Archived

### Content owner workflow

Keyword/topic selected based on user intent.
SERP and competitor pages reviewed manually.
Content brief prepared.
Tool behavior/rules tested.
Japanese copy drafted.
Factual references checked.
Native-level language review.
SEO and internal links checked.
Publish.
Monitor queries and feedback.
Update when facts/rules materially change.
Never update "last modified" merely to look fresh. Only update when meaningful content changes.

## 13. Privacy, security, and trust

### 13.1 User text privacy

All counting runs client-side.
No API route for text.
No analytics input capture.
No logs containing text.
No user text in URL/query/hash.
No localStorage/sessionStorage/cookies for text.
No third-party AI/translation/grammar endpoint.
No session replay on editor.
No persistence between visits.
No clipboard content collection.

### 13.2 Privacy policy accuracy

Japanese privacy policy must describe actual implementation: - Local text processing. - Hosting/provider technical logs if known. - Analytics decision and actual provider if used. - Cookies/storage behavior. - Third-party resources. - Contact route. - Effective date. - Data retention only if known and applicable.

Do not claim "we collect absolutely no data" if infrastructure logs or analytics collect technical information. Owner/legal review is required; PRD is not legal advice.

### 13.3 Security

HTTPS.
Input rendered as plain text only.
No unsafe HTML insertion.
No untrusted user content inside scripts.
Secure response headers.
X-Content-Type-Options: nosniff.
Referrer-Policy.
Restrictive Permissions-Policy.
CSP after testing Next.js static assets and scripts.
HSTS only after custom domain and HTTPS confirmed.
Dependencies audited and updated.
No secrets in Git.
No unnecessary CORS.
No open redirects.

## 14. Cloudflare Pages deployment details

### 14.1 Build

GitHub repository connected to Cloudflare Pages.
Framework preset: Next.js (Static HTML Export).
Build command: npx next build.
Output directory: out.
Branch: main.
Static output configured in next.config.ts.

### 14.2 Cloudflare static headers

Create public/_headers, verify output copied to out/_headers:

```text
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY

https://:project.pages.dev/*
  X-Robots-Tag: noindex
```

Verify preview pattern against actual Pages preview hostnames. Make sure production custom domain is not accidentally noindexed. Add CSP/HSTS only after validating real deployment. If Cloudflare changes its pattern syntax, follow current official docs.

### 14.3 Redirects

Create public/_redirects only for verified requirements: - Alternate host to canonical host. - HTTP to HTTPS if not already handled by Cloudflare. - Real old URL migrations. - No chains or loops. Next static export does not provide server-side redirect handling; use Cloudflare Pages redirects/rules and test them on live domain.

### 14.4 robots.txt and sitemap

robots.txt must reference the real sitemap URL.
sitemap.xml or sitemap-index.xml must be generated from approved routes.
Never ship placeholder domain.
Preview deployments must not be indexed.
Production must be indexable.
Validate live HTTP response.

### 14.5 Domain

Owner must provide domain. Configure: - Custom domain on Cloudflare Pages. - Canonical hostname (apex or www). - DNS according to Cloudflare dashboard. - HTTPS. - Alternate host redirect. - Canonical and sitemap host consistency. - Do not alter MX/email DNS records without explicit requirement.

### 14.6 Deploy and rollback

Local tests/build.
Push feature branch.
Preview deployment.
Test responsive, SEO, noindex and counter.
Merge to main.
Verify production.
Keep previous stable commit/deployment for rollback.
Document rollback steps.

## 15. Performance and Core Web Vitals

Performance targets (engineering goals, field outcomes not guaranteed): - LCP ≤ 2.5 seconds. - INP ≤ 200 ms. - CLS ≤ 0.1.

Requirements: - Keep client JavaScript minimal. - Only interactive counter components need client-side code. - Static pages should be mostly server/static rendered. - No unnecessary animation or large component libraries. - Compress images. - Set image dimensions. - Use appropriate image formats. - Avoid loading unnecessary fonts. - Use system Japanese font stack unless custom font is necessary. - Avoid layout shifts. - Do not lazy-load the true LCP image. - Lazy-load non-critical below-fold images. - Use code splitting for heavy optional analyzers. - Profile before adding optimization complexity. - Run Lighthouse/PageSpeed on home and key tools. - Track field Core Web Vitals after traffic exists.

## 16. Analytics and measurement

Analytics disabled by default. Owner approval required before adding any analytics provider.

If enabled: - Privacy-conscious solution. - Page-level aggregate events only. - Never send text, text excerpts, input value, clipboard, or filenames. - No session replay on editor. - Update privacy policy. - Add consent where required by law/provider. - Keep analytics scripts light.

Post-launch metrics: - Search Console impressions/clicks/CTR/queries. - Index coverage and crawl issues. - Organic landing pages. - Core Web Vitals. - Tool usage at aggregate level only if approved. - Copy/download/clear interactions without payload. - Feedback and issue reports.

## 17. Testing and QA requirements

### 17.1 Unit tests — counting engine

Must cover: - Empty string. - ASCII text. - Hiragana. - Katakana. - Kanji. - Mixed Japanese/Latin. - Full-width punctuation. - Half-width punctuation. - ASCII spaces. - Full-width spaces. - Tabs. - Unicode whitespace. - LF / CRLF / CR. - Leading/trailing whitespace. - Multiple blank lines. - Whitespace-only paragraphs. - Supplementary code points. - Single emoji. - Skin-tone emoji. - ZWJ family emoji. - Combining marks. - Composed/decomposed sequences. - Japanese punctuation. - Long text. - Intl.Segmenter unsupported fallback. - Full-width/half-width classification. - Kana/Kanji classification edge cases.

Expected results must be fixed test fixtures with documented conventions.

### 17.2 Component tests

Initial zero counts.
Live typing.
Paste.
Clear.
Copy success/failure.
Download.
Options.
Advanced stats toggle.
Character limit meter.
Japanese labels and errors.
Keyboard navigation.
Screen-reader labels.

### 17.3 Playwright E2E

Homepage loads.
Each tool route loads.
Input updates counts.
Clear/copy/download work.
Internal navigation.
Breadcrumbs.
404 route.
320px/390px/768px/1440px viewport.
No horizontal overflow.
No console errors.
Metadata exists on every route.
Sitemap/robots available in built output.
Unknown URL returns 404 on deployment.
Preview has noindex; production does not.

### 17.4 SEO automated checks

Create validate-seo script to check: - Missing/duplicate title. - Missing/duplicate description. - Missing/multiple H1. - Missing canonical. - Canonical host mismatch. - Wrong lang. - Noindex on production page. - Indexable page missing from sitemap. - Noindex page included in sitemap. - Broken internal links. - Broken image/alt missing. - Duplicate slug. - Missing OG tags. - Invalid JSON-LD. - Draft/unapproved programmatic page accidentally indexable. - Empty/near-duplicate programmatic content warning.

### 17.5 Manual QA

Desktop Chrome.
Firefox.
Safari where available.
Android Chrome.
iOS Safari.
Keyboard-only.
Screen reader.
Zoom 200%.
Reduced motion.
Long text.
Browser without Intl.Segmenter (mocked fallback if real browser unavailable).

## 18. Definition of Done

### Product

[ ] Japanese-only UI across all routes.
[ ] Main counter complete.
[ ] Code point, grapheme, word, byte, line, paragraph and sentence metrics.
[ ] Kana/Kanji/Latin/numeric and full/half-width breakdown.
[ ] Character-limit meter.
[ ] Clear/copy/download.
[ ] Word, byte, title, description and other approved tools.
[ ] Japanese guides and FAQs.
[ ] About/privacy/contact.
[ ] Mobile responsive.

### Development

[ ] Next.js App Router.
[ ] TypeScript strict.
[ ] Tailwind CSS.
[ ] Static export configured.
[ ] Unit/component/E2E tests.
[ ] Lint/typecheck/build pass.
[ ] No user text transmitted/stored.
[ ] No secrets committed.

### On-page SEO

[ ] Unique title/description.
[ ] H1/H2/H3 hierarchy.
[ ] Japanese search intent mapping.
[ ] Natural keyword use.
[ ] Canonical.
[ ] Internal links.
[ ] Breadcrumbs where useful.
[ ] Image alt/OG.
[ ] Schema accurate.
[ ] Japanese copy reviewed.

### Technical SEO

[ ] Crawlable static HTML.
[ ] Sitemap.
[ ] Robots.
[ ] 404.
[ ] Redirects.
[ ] Preview noindex.
[ ] Production indexable.
[ ] No broken links.
[ ] No duplicate URLs.
[ ] Search Console and Bing setup documented.
[ ] Core Web Vitals tested.

### Programmatic SEO

[ ] Page families planned.
[ ] Typed data registry.
[ ] Unique templates/content.
[ ] Approved-only indexable routes.
[ ] Unique metadata.
[ ] Content quality gates.
[ ] Sitemap generated from approved records.
[ ] No thin or duplicate pages.
[ ] Build validation passes.

### Cloudflare

[ ] Git connected.
[ ] Build command correct.
[ ] Output directory out.
[ ] Preview tested.
[ ] Custom domain connected.
[ ] HTTPS.
[ ] Canonical host.
[ ] Headers/redirects verified.
[ ] Rollback documented.

## 19. Phased implementation roadmap

### Phase 0 — Repository and architecture

Inspect repo.
Setup Next.js App Router, TypeScript, Tailwind.
Configure static export.
Configure lint, formatting, tests.
Verify build outputs out/. Exit gate: clean install, dev server, typecheck and build pass.

### Phase 1 — Counting engine

Implement isolated pure functions.
Code points/graphemes/words/bytes/lines/paragraphs/sentences.
Japanese script and width analysis.
Unit tests for Unicode edge cases. Exit gate: all counting fixtures pass.

### Phase 2 — Main UI

Japanese-only header and homepage.
Text editor and statistics.
Options, limit meter, copy, clear, download.
Responsive/accessibility. Exit gate: all controls work.

### Phase 3 — Tool pages

Word/byte/title/description counters.
Kana/Katakana/Kanji/full-half width tools.
Manuscript/social tools only when rules are verified. Exit gate: every published tool has real functionality and tests.

### Phase 4 — Content and information architecture

About/privacy/contact.
Counting guides.
FAQ.
Related tools and internal linking.
Japanese editorial review. Exit gate: no thin or placeholder content.

### Phase 5 — SEO foundation

Metadata.
Canonicals.
Sitemap/robots.
JSON-LD.
OG/favicons.
Breadcrumbs.
SEO validation script. Exit gate: automated SEO audit passes.

### Phase 6 — Programmatic SEO

Keyword map and content registry.
Use-case, script-type, writing-format, SEO-writing pages.
Quality gate and approval workflow.
Build-time static route generation.
Sitemap integration. Exit gate: all indexable generated pages unique, reviewed and useful.

### Phase 7 — QA and performance

Unit/component/E2E.
Accessibility.
Lighthouse.
Mobile/browser tests.
Security/privacy audit. Exit gate: no critical defect.

### Phase 8 — Cloudflare launch

GitHub connection.
Pages config.
Preview test.
Domain/HTTPS/DNS.
Headers/redirects.
Search Console/Bing setup. Exit gate: live production verification.

### Phase 9 — Growth and maintenance

Monitor Search Console.
Review user feedback.
Update content only when materially needed.
Expand programmatic pages only when quality gate passes.
Add features based on demand, not competitor imitation alone.

## 20. Owner inputs required

Development start ke liye in sab ka wait zaroori nahi, lekin production launch se pehle: 1. Final domain. 2. Final product/brand name. 3. Logo preference or approval. 4. Real contact email. 5. Privacy policy owner details. 6. Analytics decision (default none). 7. Japanese copy reviewer. 8. Platform-specific limit pages ke liye official sources/maintenance owner.

No invented values in production.

## 21. Official technical references

Implementation ke waqt current official documentation verify karein:

Next.js: https://nextjs.org/docs
Next.js static exports: https://nextjs.org/docs/app/guides/static-exports
Next.js Metadata API: https://nextjs.org/docs/app/getting-started/metadata-and-og-images
Cloudflare Pages Next.js static site: https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/
Cloudflare Pages build configuration: https://developers.cloudflare.com/pages/configuration/build-configuration/
Cloudflare Pages headers: https://developers.cloudflare.com/pages/configuration/headers/
Cloudflare Pages redirects: https://developers.cloudflare.com/pages/configuration/redirects/
Google Search Central: https://developers.google.com/search/docs
Helpful content guidance: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
Google spam policies: https://developers.google.com/search/docs/essentials/spam-policies
MDN Intl.Segmenter: https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter
MDN TextEncoder: https://developer.mozilla.org/docs/Web/API/TextEncoder
Unicode Text Segmentation: https://www.unicode.org/reports/tr29/

## Final instruction to Antigravity

Is PRD ke mutabiq ek complete, professional, Japanese-only character counter and writing toolkit build karein. Required stack Next.js + TypeScript + Tailwind CSS hai. Hosting Cloudflare Pages static export hai. On-page SEO, technical SEO, content SEO, programmatic SEO, privacy, accessibility, performance, testing aur deployment sab first-class requirements hain.

Pehle checklist aur architecture banayein. Phir phase-by-phase implement karein. Homepage mockup par stop na karein. Har feature ko test karein. Programmatic pages ko quality gate ke baghair index na karein. Final handover mein tamam completed aur incomplete requirements clearly report karein.
