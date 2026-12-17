import MainCounter from "@/components/MainCounter";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <section className="py-4 text-center sm:py-6">
        <p className="inline-block rounded-full bg-sakura-soft px-4 py-1 text-sm font-bold text-sakura-primary">
          日本語に最適化された文字数カウンター
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-snug sm:text-3xl">
          文字数カウンター
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-sakura-muted">
          文章を入力すると、文字数・単語数・バイト数などをその場で数えます。
          レポート、志望理由書、ブログ、メールなど、文字数が決まっている文章の確認に使えます。
        </p>
      </section>

      <MainCounter />

      <section id="howto" aria-labelledby="howto-heading" className="mt-14 scroll-mt-6">
        <h2 id="howto-heading" className="text-2xl font-bold">
          使い方
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          <li className="rounded-2xl border border-sakura-border bg-sakura-surface p-5">
            <p className="font-bold text-sakura-primary">1. 文章を入力する</p>
            <p className="mt-2 text-sm text-sakura-muted">
              上の入力欄に文章を入力するか、貼り付けてください。入力と同時に数が更新されます。
            </p>
          </li>
          <li className="rounded-2xl border border-sakura-border bg-sakura-surface p-5">
            <p className="font-bold text-sakura-primary">2. 数を確認する</p>
            <p className="mt-2 text-sm text-sakura-muted">
              空白を含む数、空白を除いた数、表示上の数など、目的に合った数を確認してください。
              上限を入力すると残りの文字数も分かります。
            </p>
          </li>
          <li className="rounded-2xl border border-sakura-border bg-sakura-surface p-5">
            <p className="font-bold text-sakura-primary">3. コピー・保存する</p>
            <p className="mt-2 text-sm text-sakura-muted">
              文章はコピーしたり、テキストファイルとして保存したりできます。
              入力した文章はブラウザの外に送信されません。
            </p>
          </li>
        </ol>
      </section>

      <section id="method" aria-labelledby="method-heading" className="mt-14 scroll-mt-6">
        <h2 id="method-heading" className="text-2xl font-bold">
          数え方
        </h2>
        <div className="mt-5 rounded-[20px] border border-sakura-border bg-sakura-surface p-5 sm:p-6">
          <dl className="space-y-4">
            <div>
              <dt className="font-bold">文字数</dt>
              <dd className="text-sm text-sakura-muted">
                空白・全角空白・改行も含めて、Unicodeのコードポイント単位で数えます。
              </dd>
            </div>
            <div>
              <dt className="font-bold">空白を除いた文字数</dt>
              <dd className="text-sm text-sakura-muted">
                半角空白、全角空白、タブ、改行などの空白を取り除いて数えます。
              </dd>
            </div>
            <div>
              <dt className="font-bold">表示上の文字数</dt>
              <dd className="text-sm text-sakura-muted">
                家族の絵文字や肌の色付き絵文字など、見た目で1文字になるまとまりを1文字として数えます。
                表示環境によって見え方が変わる場合があります。
              </dd>
            </div>
            <div>
              <dt className="font-bold">単語数・文数</dt>
              <dd className="text-sm text-sakura-muted">
                日本語の文章の区切りをもとに数えます。区切り方によって結果が変わるため、目安としてご利用ください。
              </dd>
            </div>
            <div>
              <dt className="font-bold">行数・段落数</dt>
              <dd className="text-sm text-sakura-muted">
                改行で区切られた行を数えます。最後に改行がある場合は、最後の空の行も数えます。
                空の行で区切られたまとまりを段落として数えます。
              </dd>
            </div>
            <div>
              <dt className="font-bold">サイトによって数が違う理由</dt>
              <dd className="text-sm text-sakura-muted">
                絵文字は数え方で数が変わります。家族の絵文字は、見た目では1文字でも、
                コードポイントでは7文字、UTF-16単位では11単位になります。
                このサイトでは「表示上の文字数」「文字数」「UTF-16単位」を分けて表示するので、
                他のサイトやアプリと数が違うときは、どの数え方かを確認できます。
              </dd>
            </div>
            <div>
              <dt className="font-bold">原稿用紙・読む時間</dt>
              <dd className="text-sm text-sakura-muted">
                原稿用紙は400字詰めで何枚になるかの目安です。空のマスや字下げの扱いは
                学校や出版社で違うため、提出先の決まりを優先してください。
                読む時間は分速600字、音読時間は分速300字で計算した目安です。
              </dd>
            </div>
            <div>
              <dt className="font-bold">全角・半角</dt>
              <dd className="text-sm text-sakura-muted">
                かな・漢字・全角記号などを全角、半角英数字・半角カタカナなどを半角として数えます。
                絵文字はどちらにも含めません。
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
