## プロジェクトのバージョンを確認する

`src/design-system.css`の1行目にバージョンが書かれています。[変更履歴](/docs/changelog)と見比べて、新しくなった点と、コードの修正が必要かどうかを確認します。末尾が`-dev`のバージョンは、リリースとリリースの間の状態です。

このサイトのコマンドは、最新のリリースをインストールします。

## アップデートする

1. 変更されるファイルを正確に確認できるように、先にプロジェクトをコミットします。
2. 上書きされるファイルの一覧を確認します。

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite --dry-run
```

3. アップデートします。個別にインストールしたコンポーネントも同じように更新します。

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

4. AI向けのドキュメントをインストールしている場合は、それも更新します。更新しないと、AIが古いバージョンの内容を読んでしまいます。

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
```

5. プロジェクトの型チェックとテストを実行し、主な画面をいくつか開いて確認します。

6. 変更履歴の「Removed files」にあるファイルを削除します。コマンドはファイルを追加、上書きするだけで、削除はしません。

## 0.1から0.2へ

0.1はRadix、0.2はBase UIを使っています。`components.json`の変更、`components/ui`のファイルの再インストール、プロジェクト側のコードの一部修正が必要です。手順は[変更履歴](/docs/changelog)に順番どおりに載せています。専用のブランチで作業することをおすすめします。

## 以前のバージョンをインストールする

リリースごとにタグがあります。リポジトリをプロジェクトと同じ階層にクローンし、使いたいバージョンのタグに切り替えます。

```bash
git clone https://github.com/trungnttb/admin-design-system.git
cd admin-design-system && git checkout v0.1.0
```

続いてプロジェクトの中で、URLの代わりにそのフォルダーへのパスを指定します。shadcnは`C:/...`形式のパスを読み込めないため、相対パスを使ってください。

```bash
npx shadcn@latest add ../admin-design-system/r/starter.json --overwrite
```

## 上書きされるファイル

`--overwrite`を付けると、`components/ui`にあるshadcn本体のファイルも、プロジェクトで編集したものを含めて上書きされます。編集したファイルがある場合は`git diff`を確認し、残したいものを元に戻します。

```bash
git checkout -- src/components/ui
```

`components/ui`のファイルは、デザインシステムではなく、コマンドを実行した時点のshadcnから取得されます。npmパッケージは、デザインシステムで動作を確認したバージョンの範囲でインストールされます。

プロジェクト独自のコードは、インストールしたファイルではなく、自分のファイルに書いてください。そうすれば、アップデートで失われることはありません。
