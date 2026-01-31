-- 匿名投稿フラグを追加
ALTER TABLE titles ADD COLUMN is_anonymous BOOLEAN DEFAULT FALSE;

-- user_idをnullableに変更（ログインなし投稿用）
ALTER TABLE titles ALTER COLUMN user_id DROP NOT NULL;

-- 匿名投稿を許可するポリシーを追加
CREATE POLICY "誰でも投稿可能"
  ON titles FOR INSERT
  WITH CHECK (true);

-- 既存の投稿ポリシーを削除（競合を避けるため）
DROP POLICY IF EXISTS "認証ユーザーのみ投稿可能" ON titles;
