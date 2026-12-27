# タスクカンバン

タスクを「未着手」「進行中」「完了」の3つの列で管理する、カンバン形式の Web アプリです。Next.js と Supabase で作っています。

> [!WARNING]
> ログイン機能はまだありません。`tasks` テーブルは、接続情報（URL と publishable キー）を知っている人なら誰でも読み書きできる設定です。インターネットに公開する前に、認証を導入し、RLS ポリシーを所有者だけに絞り込んでください。

## できること

- タスクの一覧表示・追加・編集・削除
- ステータスの変更による列の移動（編集画面で変更します。ドラッグ＆ドロップには未対応です）
- ダークモード（OS の設定に合わせて切り替わります）
- スマートフォンの画面幅での表示

タイトルは必須で100文字まで、説明は任意で1000文字までです。

## 使用技術

| 分類 | 技術 |
| --- | --- |
| フレームワーク | Next.js 16（App Router）、React 19 |
| 言語 | TypeScript |
| データベース | Supabase（PostgreSQL） |
| UI | shadcn/ui（Base UI）、Tailwind CSS 4、Lucide |
| テスト | Vitest、React Testing Library |

## セットアップ

Node.js 22.22.2 以上の 22 系、24.15 以上の 24 系、または 26 以上と、Supabase のプロジェクトが必要です。

1. リポジトリを取得したフォルダで、依存パッケージをインストールします。

   ```bash
   npm install
   ```

2. Supabase の SQL Editor で [`supabase/migrations/20261226074713_create_tasks.sql`](supabase/migrations/20261226074713_create_tasks.sql) の内容を実行し、`tasks` テーブルを作成します。

3. `.env.example` をコピーして `.env.local` を作り、Supabase プロジェクトの値を設定します。

   ```bash
   cp .env.example .env.local
   ```

   | 環境変数 | 値 |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | プロジェクトの URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable キー（`sb_publishable_...`） |

   どちらもブラウザに公開される値です。secret キー（`sb_secret_...`）は設定しないでください。

4. 開発サーバーを起動し、<http://localhost:3000> を開きます。

   ```bash
   npm run dev
   ```

   Supabase に接続できないときは、ターミナルに `[Supabase] 接続失敗: ...` と表示されます。

## コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番用にビルド |
| `npm run start` | ビルドしたアプリを起動 |
| `npm run lint` | ESLint を実行 |
| `npm test` | テストを実行（ファイルの変更を監視し続ける） |
| `npm run test:run` | テストを1回だけ実行 |
| `npx tsc --noEmit` | 型チェック |

テストでは Supabase への通信をメモリ上で再現するため、Supabase の設定がなくても実行できます。

## フォルダ構成

```text
app/                  ページ、Server Actions、テーマ（globals.css）
components/           ボードやダイアログなど、アプリ固有のコンポーネント
components/ui/        shadcn/ui の部品
lib/                  Supabase クライアント、タスクの取得と入力チェック
supabase/migrations/  データベースのスキーマ
__tests__/            テスト
```

設計の詳細、コーディング規約、デザインルールは [CLAUDE.md](CLAUDE.md) にまとめています。
