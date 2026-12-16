import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "文字数カウンター｜日本語の文字数を数える",
  description:
    "日本語の文章を入力すると、文字数・空白を除いた文字数・表示上の文字数・単語数・UTF-8バイト数などをその場で数えます。入力した文章はブラウザの外に送信されません。",
};

function SakuraMark() {
  return (
    <svg
      width="30"
      height="30"
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <g fill="#F28B82">
        <path d="M20 4c2.4 3.2 2.4 7 0 10-2.4-3-2.4-6.8 0-10z" />
        <path d="M34 12c-1 3.9-3.8 6.2-7.6 6.6.8-3.7 3.4-6.1 7.6-6.6z" />
        <path d="M30 28c-3.9 1-7.4-.4-9.4-3.6 3.6-1.2 7.1.1 9.4 3.6z" />
        <path d="M10 28c2.3-3.5 5.8-4.8 9.4-3.6-2 3.2-5.5 4.6-9.4 3.6z" />
        <path d="M6 12c4.2.5 6.8 2.9 7.6 6.6C9.8 18.2 7 15.9 6 12z" />
      </g>
      <circle cx="20" cy="19" r="2.6" fill="#5546A5" />
    </svg>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  const year = new Date().getFullYear();
  return (
    <html lang="ja">
      <body>
        <header className="border-b border-sakura-border bg-sakura-surface/90">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex min-h-11 items-center gap-2 text-lg font-bold text-sakura-text no-underline"
            >
              <SakuraMark />
              文字数カウンター
            </Link>
            <nav aria-label="主な案内" className="ml-auto">
              <ul className="flex flex-wrap items-center gap-x-1 gap-y-1 text-sm sm:text-base">
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center rounded-lg px-3 text-sakura-primary hover:bg-sakura-soft"
                    href="/#counter"
                  >
                    文字数を数える
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center rounded-lg px-3 text-sakura-primary hover:bg-sakura-soft"
                    href="/#howto"
                  >
                    使い方
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center rounded-lg px-3 text-sakura-primary hover:bg-sakura-soft"
                    href="/#method"
                  >
                    数え方
                  </Link>
                </li>
                <li>
                  <ThemeToggle />
                </li>
              </ul>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 border-t border-sakura-border bg-sakura-surface">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm text-sakura-muted sm:px-6">
            <p className="font-bold text-sakura-text">文字数カウンター</p>
            <nav aria-label="下部の案内">
              <ul className="flex flex-wrap gap-x-4">
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center text-sakura-primary"
                    href="/#counter"
                  >
                    文字数を数える
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center text-sakura-primary"
                    href="/#howto"
                  >
                    使い方
                  </Link>
                </li>
                <li>
                  <Link
                    className="inline-flex min-h-11 items-center text-sakura-primary"
                    href="/#method"
                  >
                    数え方
                  </Link>
                </li>
              </ul>
            </nav>
            <p className="ml-auto">© {year} 文字数カウンター</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
