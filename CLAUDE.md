# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## プロジェクトの現状

カンバン形式のタスク管理アプリ用のリポジトリ。トップページ（`/`）でタスクの一覧表示・追加・編集・削除ができる。

- タスクは Supabase の `tasks` テーブルに保存する。スキーマの変更は Supabase MCP で適用し、同じ SQL を `supabase/migrations/` にも置く（ファイル名のバージョンは DB の履歴に合わせる）。
- 列の移動は編集画面でステータスを変えて行う。ドラッグ＆ドロップは未実装。
- 画面のボタン・フォーム・カード・ダイアログは shadcn/ui で構成している。
- ログイン機能は未実装。`tasks` の RLS ポリシーは全員に全操作を許可しているため、公開前に認証を導入し、所有者で絞り込む必要がある。

## コマンド

パッケージマネージャーは npm（`package-lock.json`）。

```bash
npm run dev        # 開発サーバー（http://localhost:3000）
npm run build      # 本番ビルド
npm run lint       # ESLint
npx tsc --noEmit   # 型チェック（専用スクリプトなし）
npm test           # Vitest（ウォッチモードで常駐する）
npm run test:run   # Vitest（1回だけ実行して終了）

npm run test:run -- __tests__/page.test.tsx   # 単一ファイル
npm run test:run -- -t "テスト名の一部"         # テスト名で絞り込み

npx shadcn@latest add <名前>             # shadcn/ui のコンポーネントを追加
npx shadcn@latest add <名前> --dry-run   # 書き込まずに変更内容を確認
npx shadcn@latest docs <名前>            # ドキュメントと使用例の参照先を表示
```

## アーキテクチャ

Next.js 16（App Router）+ React 19 + Tailwind CSS 4 + TypeScript（strict）。`src/` は使わず、ルートは直下の `app/` に置く。import エイリアス `@/*` はリポジトリ直下を指す。

### レンダリングとキャッシュ

`next.config.ts` で `cacheComponents` と `partialPrefetching` を有効にしており、従来の App Router と前提が異なる。

- データ取得はデフォルトで動的。キャッシュしたいページ・コンポーネント・関数にだけ `use cache` を付け、`cacheLife` / `cacheTag` で制御する。
- 静的シェルを先に返し、動的な部分はストリーミングされる。
- `runtime` のルートセグメント設定は使えない（`export const runtime` を書かない）。
- クライアント遷移で離れたルートはアンマウントされず `<Activity>` で非表示になり、state が残ることがある。ダイアログやフォームの state が遷移でリセットされる前提で書かない。
- `<Link>` のプリフェッチは、デフォルトではルートごとに共通の App Shell のみ。`params` / `searchParams` に依存する内容まで先読みするには `prefetch={true}` を付ける。

詳細は `node_modules/next/dist/docs/app/` の `getting-started/caching.md` と `guides/preserving-ui-state.md` を参照。

### Supabase

- 環境変数のキーは `.env.example`、実際の値は `.env.local`（git 管理外）に置く。キーを増やすときは `.env.example` にも追記する。
- `NEXT_PUBLIC_` の付いた値はブラウザに公開される。secret キー（`sb_secret_...`）には付けない。
- クライアントは `lib/supabase.ts` の `supabase` を使う。publishable キーで接続するため、アクセス制御は RLS に依存する。テーブルを作るときは必ず RLS を有効にし、ポリシーを定義する。
- このクライアントは Cookie でのセッション管理に対応していない。サーバー側でログイン状態を扱うときは `@supabase/ssr` を導入する。
- `lib/supabase.ts` は環境変数がないと import 時に例外を投げる。Vitest は `.env.local` を `process.env` に読み込まないので、これを使うコードのテストではモジュールをモック化する。
- サーバー起動時に `instrumentation.ts` が `lib/check-supabase-connection.ts` を実行する。失敗時だけ `[Supabase] 接続失敗: ...` を出し、起動は止めない。確認するのは URL と API キーの有効性（`/auth/v1/health`）で、DB へのクエリは行わない。

### スタイル

- Tailwind 4 は `tailwind.config` を使わず、`app/globals.css` の `@theme inline` でテーマを定義する。PostCSS ではなく、`next.config.ts` の `turbopack.rules` に設定した `@tailwindcss/turbopack` ローダーで処理している。
- 色は shadcn/ui の CSS 変数（`--background` / `--primary` など）で定義し、`prefers-color-scheme` でダークモードに切り替える。shadcn/ui 標準の `.dark` クラス方式は使わない。
- Geist フォントは `app/layout.tsx` で CSS 変数として読み込む。既定は Geist Sans（`html` に `font-sans` を適用）。等幅にする要素には `font-mono` を付ける。

### shadcn/ui

- 設定は `components.json`。スタイルは `base-nova`、アイコンは `lucide-react`。
- `components/ui/` は CLI が生成する部品の置き場所。アプリ固有のコンポーネントは `components/` 直下に置く。
- 土台は Radix UI ではなく Base UI（`@base-ui/react`）。`asChild` は使えず、要素の差し替えには `render` を使う。Button をリンクなど `<button>` 以外にするときは `nativeButton={false}` も付ける。
- クラス名の結合には `@/lib/utils` の `cn` を使う。
- 色は `bg-primary` や `text-muted-foreground` などのテーマのトークンで指定する。
- `add` の後は `app/globals.css` の差分を確認する。初期化時に CLI が `.dark` 方式のダークモードと自己参照の `--font-sans: var(--font-sans)` を書き込んだため、手で修正してある。書き戻されていたら元に戻す。

### デザインルール

画面を追加・変更するときは、トップページの見た目に揃える。

- **部品**: 素の HTML で作る前に shadcn/ui の部品を探し、なければ `add` する。見た目の調整は使う側の `className` で行い、`components/ui/` は直接編集しない。
- **色**: `--primary`（インディゴ）は主要な操作とロゴにだけ使う。ステータスの色は `bg-status-todo` / `bg-status-in-progress` / `bg-status-done` を使い、色だけで意味を伝えず必ずラベルを添える。色を増やすときは `app/globals.css` にライトとダークの両方の値を定義し、`@theme inline` にも登録する。
- **ボタン**: 主要な操作は `default`、キャンセルは `outline`、カード内の操作は `ghost` + `icon-sm`、削除の確定は `destructive`。アイコンだけのボタンには、対象がわかる `aria-label`（例: `「タスク名」を編集`）と `title` を付ける。
- **アイコン**: `lucide-react` を使う。ボタン内で文字と並べるときは `data-icon="inline-start"` を付ける。
- **ダイアログ**: 入力は `Dialog`、取り消せない操作の確認は `AlertDialog` を使い、どちらもタイトルと説明文を付ける。入力ダイアログは外側のクリックで閉じない。処理中は確定ボタンを無効にしてスピナーを出し、失敗時は開いたまま `FieldError` で理由を示す。
- **状態の表示**: 読み込み中は実際の配置に合わせた `Skeleton`（読み上げ用の文言を `sr-only` で添える）、0件は `Empty`、読み込み失敗は `Alert` の `destructive` を使う。
- **レイアウト**: スマホ幅では1列、`md` 以上で3列。ユーザーが入力した文字列には `min-w-0` と `wrap-anywhere` を付け、長い文字列でもはみ出さないようにする。
- **確認**: 見た目を変えたら Playwright MCP で、ライト・ダーク・スマホ幅（375px）の表示を確認する。

### テスト

- Vitest + React Testing Library（jsdom）。テストは `__tests__/` に置く。
- `globals` は無効なので、`test` / `expect` などは `vitest` から import する。`@testing-library/jest-dom` は未導入のため、`toBeInTheDocument()` などのマッチャーは使えない。
- `globals` が無効だと React Testing Library の自動 cleanup が働かない。1ファイルで複数回 `render` する場合は `afterEach(cleanup)` を書く。
- `async` の Server Component は Vitest でテストできない（公式ガイドは E2E テストを推奨）。
- `__tests__/page.test.tsx` はトップページの画面操作を検証する。Supabase への通信は `__tests__/helpers/fake-tasks-api.ts` でメモリ上に再現しているので、`tasks` へのクエリを変えるときは一緒に更新する。

### コーディングルール
- 変更後は必ず、'npm test'でテストが通ることを確認してください
- 変更は1つの関心ごとに絞り、小さい単位で行ってください。
- 指示された範囲以外のコードを変更しないでください。

### コーディング規約
- コンポーネントは関数コンポーネントで記述してください
- 変数名・関数名はキャメルケースで書いてください。

### テストルール
- 網羅性: 正常系・異常系・境界値を検討してください
- 可読性: テスト名に条件と期待する結果を明示してください
- 保守性: 実装の内部構造ではなくユーザーから見た振る舞いをテストしてください
- 独立性: テスト間で状態を共有しないでください
- 状態遷移：画面遷移の順方向・逆方向を検証してください
- モック方針：外部依存のみモック化してください

### 禁止事項
- console.logを本番コードに残さないでください
- 既存のテストを削除しないでください
- any型を使用しないでください

## MCP活用ルール
- Next.js・Supabase・Vitest・shadcn/uiなどの最新仕様はContext7 MCPを使って公式ドキュメントを確認してください

