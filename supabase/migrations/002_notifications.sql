-- 通知テーブル
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title_id UUID REFERENCES titles(id) ON DELETE CASCADE,
  from_user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_read ON notifications(user_id, read);

-- RLS有効化
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 通知ポリシー
CREATE POLICY "自分の通知のみ閲覧可能"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "認証ユーザーのみ通知作成可能"
  ON notifications FOR INSERT
  WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "自分の通知のみ更新可能"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "自分の通知のみ削除可能"
  ON notifications FOR DELETE
  USING (auth.uid() = user_id);

-- いいね時に通知を自動作成するトリガー
CREATE OR REPLACE FUNCTION public.handle_new_like()
RETURNS TRIGGER AS $$
DECLARE
  title_owner_id UUID;
BEGIN
  -- タイトルの所有者を取得
  SELECT user_id INTO title_owner_id FROM titles WHERE id = NEW.title_id;

  -- 自分自身へのいいねは通知しない
  IF title_owner_id != NEW.user_id THEN
    INSERT INTO notifications (user_id, type, title_id, from_user_id)
    VALUES (title_owner_id, 'like', NEW.title_id, NEW.user_id);
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_like_created
  AFTER INSERT ON likes
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_like();
