# 案件管理アプリ 実行計画 TODO

## フェーズ1: プロジェクト初期セットアップ

- [x] Next.js 15プロジェクトの作成（App Router、TypeScript）
- [x] TailwindCSSの設定
- [x] ESLint / Prettierの設定
- [x] 環境変数ファイルの作成（`.env.local`、`.env.example`）
- [x] ディレクトリ構成の作成
- [x] TypeScript型定義ファイルの作成（`src/types/`）

## フェーズ2: Docker / ローカル開発環境

- [x] `docker-compose.yml`の作成（DynamoDB Local, MongoDB, 管理UI）
- [x] Dockerfile（本番用）の作成（`docker/Dockerfile`）
- [x] DynamoDB Localの接続確認
- [x] MongoDB（DocumentDB互換）の接続確認
- [x] DB初期化スクリプトの作成（`scripts/`）

## フェーズ3: 共通UIコンポーネント

- [x] レイアウトコンポーネント（`src/app/layout.tsx`）
- [x] ヘッダーコンポーネント
- [x] サイドバーコンポーネント
- [x] ボタンコンポーネント（`src/components/ui/Button.tsx`）
- [x] テーブルコンポーネント（`src/components/ui/Table.tsx`）
- [x] フォーム入力コンポーネント（Input、Select、DatePicker）
- [x] モーダルコンポーネント
- [x] ローディング / エラー表示コンポーネント

## フェーズ4: 認証機能

- [x] NextAuth.js 5 設定（`src/lib/auth/`）
  - [x] 開発用: Credentials Provider（モックユーザー）
  - [x] 本番用: Cognito OIDC Provider
- [x] 認証ミドルウェアの実装（`src/middleware.ts`）
- [x] ログイン画面の作成（`src/app/(auth)/login/`）
- [x] 認証状態管理（JWT戦略、SessionProvider）
- [x] ユーザー情報取得API（`/api/users/me`）

## フェーズ5: データベース接続

- [x] DynamoDB接続設定（`src/lib/db/dynamodb.ts`）
- [x] DocumentDB/MongoDB接続設定（`src/lib/db/documentdb.ts`）
- [x] テーブル / コレクション設計・作成スクリプト（`scripts/`）
- [x] リポジトリパターンの実装（`src/lib/repositories/projectRepository.ts`）

## フェーズ6: 案件管理機能

- [x] 案件CRUD API（`src/app/api/projects/`）
  - [x] 一覧取得（フィルタ・ソート対応）
  - [x] 詳細取得・作成・更新・削除
- [x] 案件一覧画面（`src/app/(dashboard)/projects/page.tsx`）
  - [x] テーブルビュー表示、フィルタ機能、ソート機能
  - [x] 「作成中の案件を表示」チェックボックス
- [x] 案件詳細画面（`src/app/(dashboard)/projects/[id]/page.tsx`）
- [x] 案件作成画面（`src/app/(dashboard)/projects/new/page.tsx`）
- [x] 案件編集画面（`src/app/(dashboard)/projects/[id]/edit/page.tsx`）
- [x] 経済価値算出機能
  - [x] API（`src/app/api/projects/[id]/economic-value/route.ts`）
  - [x] 画面（計算モード / 直接入力モード）
- [x] コスト算出機能
  - [x] API（`src/app/api/projects/[id]/cost-score/route.ts`）
  - [x] 画面（3カテゴリ×チェック項目）
- [x] 案件作成フロー（作成→経済価値→コスト→詳細画面）
- [x] カスタムフック（`src/hooks/useProjects.ts`）

## フェーズ6.5: ダッシュボード機能

- [x] Rechartsのインストール
- [x] ダッシュボード画面（`src/app/(dashboard)/dashboard/page.tsx`）
  - [x] 散布図（コスト×経済価値）
  - [x] フィルタ機能（組織、フェーズ、重点技術タグ、重点領域）
  - [x] 重点領域ごとの中央値プロット
  - [x] 凡例（二段構成: 通常プロット/中央値）
- [x] サイドバーにナビゲーション追加
- [x] ダッシュボードレイアウトのFlexbox化

## フェーズ6.6: リソース管理機能

- [x] リソースの型定義（`src/types/resource.ts`）
- [x] MongoDBコレクション設計（`scripts/init-mongodb.ts`）
- [x] リソースリポジトリ（`src/lib/repositories/resourceRepository.ts`）
- [x] リソースCRUD API（`src/app/api/resources/`）
  - [x] 一覧取得（フィルタ・ソート対応、案件情報結合）
  - [x] 詳細取得・作成・更新・削除・稼働日更新
- [x] リソース概略画面（`src/app/(dashboard)/resources/overview/page.tsx`）
  - [x] 人月集計テーブル（重点領域別、ロールフィルタ、ソート）
  - [x] 稼働日集計テーブル（担当者別、ロールフィルタ、稼働日ハイライト）
  - [x] 半期選択機能
  - [x] 閲覧専用（CRUD機能なし）
- [x] リソース詳細画面（`src/app/(dashboard)/resources/page.tsx`）
  - [x] テーブルビュー、フィルタ、ソート、稼働日セル直接編集
  - [x] 半期切替機能
  - [x] 新規作成・編集・削除機能
- [x] サイドバーにナビゲーション追加（リソース概略 / リソース詳細）
- [x] カスタムフック（`src/hooks/useResources.ts`）
- [x] 案件への人月データ自動計算・保存
  - [x] ManMonths型定義（`src/types/project.ts`）
  - [x] 人月計算ユーティリティ（`src/lib/utils/manMonthCalculator.ts`）
  - [x] リソースAPI更新時に案件の人月を自動再計算
  - [x] 案件詳細画面に人月セクションを追加

## フェーズ7: ファイル管理機能

- [x] S3クライアント設定（`src/lib/s3/`）
- [x] アップロード用署名付きURL生成
- [x] ファイルリポジトリ（`src/lib/repositories/fileRepository.ts`）
- [x] ファイルCRUD API（`src/app/api/projects/[id]/files/`）
  - [x] 一覧取得・アップロード・削除
- [x] ファイル管理コンポーネント（`src/components/features/files/`）
  - [x] ファイル一覧表示・アップロード・ダウンロード
- [x] 案件詳細画面にファイル管理セクションを追加
- [x] 案件詳細画面のスクロール修正（ファイルセクションが見切れる問題）

## フェーズ8: ユーザー・権限管理

- [ ] ロールベースアクセス制御の実装
- [ ] 管理者用API（`GET /api/users`）
- [ ] 管理画面（`src/app/(dashboard)/admin/page.tsx`）
  - [ ] ユーザー一覧表示
  - [ ] ロール変更機能

## フェーズ9: AWS CDK インフラ構築

- [ ] CDKプロジェクト初期化（`cdk/`）
- [ ] NetworkStack（VPC、サブネット）
- [ ] DatabaseStack（DynamoDB、DocumentDB）
- [ ] StorageStack（S3バケット）
- [ ] AppStack（Fargate、ALB、OIDC設定）

## フェーズ10: テスト・品質管理

- [ ] Jest / React Testing Libraryのセットアップ
- [ ] 単体テストの作成
- [ ] E2Eテスト環境の準備（Playwright）

## フェーズ11: デプロイ・運用準備

- [ ] CI/CDパイプラインの構築
- [ ] 本番環境へのデプロイ
- [ ] 動作確認・検証

---

## 優先度の高いタスク（MVP）

最小限の機能でリリースするために優先すべきタスク：

1. フェーズ1: プロジェクト初期セットアップ
2. フェーズ2: Docker / ローカル開発環境
3. フェーズ3: 共通UIコンポーネント（最低限）
4. フェーズ5: データベース接続（DynamoDB）
5. フェーズ6: 案件管理機能（CRUD）
6. フェーズ4: 認証機能（ローカル開発用のモック含む）

---

## 備考

- 各フェーズは依存関係があるため、順番に実施することを推奨
- 認証機能はローカル開発時はモック化して開発を進めることが可能
- テストは機能実装後に追加予定（仕様書記載の通り）
