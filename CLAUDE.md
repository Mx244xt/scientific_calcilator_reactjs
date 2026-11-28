# 関数電卓 (scientific_calcilator_reactjs)

公開中の関数電卓アプリ。React製、フロントのみ（認証・DBなし）。本番: https://scientific-calcilator.mx244.com/

## 進め方
- 返答・ドキュメント・コメントは日本語
- 方針（2026-11-28 ユーザー指示）: AI駆動開発でリッチに改修していく
- 改修はブランチ + PR で進め、テスト・CI全通過を確認する
- prodブランチへのマージ（=本番デプロイ）とAWS設定変更は都度ユーザーの承認が必要

## 構成
- React 18 + TypeScript + Vite、MUI 5、Tailwind 3
- テスト: Vitest（`npm run test`）
- vite.config.ts で build.outDir = "build" に設定済み

## デプロイ
- prodブランチへpush → GitHub Actions (.github/workflows/aws-push-prod.yaml) → S3 `scientific-calcilator-reactjs.mx244.com` (us-east-1) へ `build` をコピー

## 既知の残件
- Dependabot PR #11: form-data 3.0.1 → 3.0.4（2026-11-28時点）
