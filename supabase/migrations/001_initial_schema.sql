-- TitleNovel データベーススキーマ
-- Supabaseのダッシュボード SQL Editor で実行してください

-- プロフィールテーブル
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- タイトルテーブル
CREATE TABLE titles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) <= 200),
  genre TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- いいねテーブル
CREATE TABLE likes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title_id UUID REFERENCES titles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, title_id)
);

-- インデックス
CREATE INDEX idx_titles_user_id ON titles(user_id);
CREATE INDEX idx_titles_created_at ON titles(created_at DESC);
CREATE INDEX idx_likes_title_id ON likes(title_id);
CREATE INDEX idx_likes_user_id ON likes(user_id);

-- Row Level Security (RLS) を有効化
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- ユーザー作成時に自動でプロフィールを作成するトリガー
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Profiles ポリシー
CREATE POLICY "プロフィールは誰でも閲覧可能"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "自分のプロフィールのみ更新可能"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Titles ポリシー
CREATE POLICY "タイトルは誰でも閲覧可能"
  ON titles FOR SELECT
  USING (true);

CREATE POLICY "認証ユーザーのみ投稿可能"
  ON titles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "自分のタイトルのみ削除可能"
  ON titles FOR DELETE
  USING (auth.uid() = user_id);

-- Likes ポリシー
CREATE POLICY "いいねは誰でも閲覧可能"
  ON likes FOR SELECT
  USING (true);

CREATE POLICY "認証ユーザーのみいいね可能"
  ON likes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "自分のいいねのみ削除可能"
  ON likes FOR DELETE
  USING (auth.uid() = user_id);
