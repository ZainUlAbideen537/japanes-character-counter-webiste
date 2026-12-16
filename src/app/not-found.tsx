import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-bold tracking-widest text-sakura-accent">404</p>
      <h1 className="mt-3 text-3xl font-bold">ページが見つかりませんでした</h1>
      <p className="mt-4 text-sakura-muted">
        お探しのページは移動したか、削除された可能性があります。
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-xl bg-sakura-primary px-6 py-3 font-bold text-sakura-on-primary hover:bg-sakura-primary-hover"
      >
        文字数カウンターへ戻る
      </Link>
    </div>
  );
}
