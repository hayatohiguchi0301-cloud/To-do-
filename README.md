# Patho Task

ISO 15189認定病院の病理検査室向け業務ToDoアプリです。大きなタスクに複数の作業項目を登録し、優先度・期限・担当者・区分を管理できます。

## Windows版を使う

`Patho-Task-Windows-1.0.0.exe` をダブルクリックします。インストール不要のポータブル版です。アプリは公開済みのPatho Taskへ安全な専用ウィンドウで接続するため、利用時はインターネット接続が必要です。入力内容はWindowsユーザーごとのアプリ領域に保存されます。

## 開発

```powershell
npm install
npm run dev
```

デスクトップ画面を確認する場合：

```powershell
npm run desktop
```

Windows実行ファイルを作成する場合：

```powershell
npm run desktop:dist
```

## GitHubへ保存する

このフォルダー全体をGitHubリポジトリへpushできます。`v1.0.0`のようなタグをpushするか、GitHub Actionsの「Build Windows app」を手動実行すると、Windows版がArtifactsに生成されます。

## 運用上の注意

現在は端末内保存です。ISOの正式記録として運用する場合は、共有データベース、変更者・変更日時、監査履歴、権限管理、バックアップを追加してください。
