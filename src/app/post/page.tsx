"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

const genres = ["ファンタジー", "恋愛", "SF", "ホラー", "コメディ", "ミステリー", "その他"];

export default function PostPage() {
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState(genres[0]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);
      setAuthChecked(true);
    };
    checkAuth();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("タイトルを入力してください");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const postData: any = {
        title: trimmedTitle,
        genre,
        is_anonymous: isAnonymous || !userId,
      };

      // ログインしていて匿名でない場合のみuser_idを設定
      if (userId && !isAnonymous) {
        postData.user_id = userId;
      }

      const { error: insertError } = await supabase
        .from("titles")
        .insert(postData);
      if (insertError) throw insertError;
      router.push("/");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "投稿に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const charCount = title.length;
  const isOverLimit = charCount > 200;

  if (!authChecked) {
    return (
      <div className="loading-state">
        <div className="inline-block w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="page-title mb-4">タイトルを投稿</h1>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="error-box">{error}</div>}

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1.5">
              タイトル
            </label>
            <textarea
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`input-field resize-none ${isOverLimit ? "border-red-500 focus:border-red-500 focus:ring-red-500/20" : ""}`}
              rows={3}
              placeholder="あなたの考えたタイトルを入力..."
              autoFocus
            />
            <p className={`text-xs mt-1.5 text-right ${isOverLimit ? "text-red-500" : "text-gray-400"}`}>
              {charCount}/200
            </p>
          </div>

          <div>
            <label htmlFor="genre" className="block text-sm font-medium text-gray-700 mb-1.5">
              ジャンル
            </label>
            <select
              id="genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="input-field"
            >
              {genres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          {userId && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">匿名で投稿する</span>
            </label>
          )}

          {!userId && (
            <p className="text-sm text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
              ログインせずに投稿すると匿名になります
            </p>
          )}

          <button
            type="submit"
            disabled={loading || isOverLimit || !title.trim()}
            className="btn-primary w-full"
          >
            {loading ? "投稿中..." : "投稿する"}
          </button>
        </form>
      </div>
    </div>
  );
}
