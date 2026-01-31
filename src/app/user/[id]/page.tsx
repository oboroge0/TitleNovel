"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient, Profile, Title } from "@/lib/supabase";
import TitleCard from "@/components/TitleCard";

export default function UserPage() {
  const params = useParams();
  const userId = params.id as string;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [titles, setTitles] = useState<Title[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      setProfile(profileData);

      const { data: titlesData } = await supabase
        .from("titles")
        .select(`*, profiles (id, username), likes (count)`)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (titlesData) {
        setTitles(titlesData.map((t: any) => ({ ...t, like_count: t.likes?.[0]?.count || 0 })));
      }

      if (user) {
        const { data: likesData } = await supabase.from("likes").select("title_id").eq("user_id", user.id);
        if (likesData) setLikedIds(new Set(likesData.map(l => l.title_id)));
      }

      setLoading(false);
    };
    fetchData();
  }, [userId]);

  const handleEdit = () => {
    setEditUsername(profile?.username || "");
    setError("");
    setEditing(true);
  };

  const handleSave = async () => {
    const trimmed = editUsername.trim();
    if (!trimmed) {
      setError("ユーザー名を入力してください");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ username: trimmed })
        .eq("id", userId);

      if (updateError) {
        if (updateError.code === "23505") {
          setError("このユーザー名は既に使われています");
        } else {
          throw updateError;
        }
        return;
      }

      setProfile((prev) => prev ? { ...prev, username: trimmed } : null);
      setEditing(false);
    } catch (err: any) {
      setError(err.message || "保存に失敗しました");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    setTitles((prev) => prev.filter((t) => t.id !== id));
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="inline-block w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="empty-state">
        <p className="text-gray-400">ユーザーが見つかりません</p>
      </div>
    );
  }

  const isOwner = currentUserId === userId;
  const totalLikes = titles.reduce((sum, t) => sum + (t.like_count || 0), 0);
  const initial = profile.username?.[0]?.toUpperCase() || "?";

  return (
    <div>
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-lg font-bold text-gray-900 truncate">
              {profile.username}
            </h1>
            <div className="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
              <span>{titles.length} 作品</span>
              <span>{totalLikes} いいね</span>
            </div>
          </div>
          {isOwner && (
            <button
              onClick={handleEdit}
              className="btn-secondary btn-sm"
            >
              編集
            </button>
          )}
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-5">
            <h2 className="text-lg font-bold text-gray-900 mb-4">プロフィール編集</h2>

            {error && <div className="error-box mb-4">{error}</div>}

            <div className="mb-4">
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1.5">
                ユーザー名
              </label>
              <input
                id="username"
                type="text"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
                className="input-field"
                placeholder="ユーザー名"
                autoFocus
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setEditing(false)}
                className="btn-secondary flex-1"
                disabled={saving}
              >
                キャンセル
              </button>
              <button
                onClick={handleSave}
                className="btn-primary flex-1"
                disabled={saving}
              >
                {saving ? "保存中..." : "保存"}
              </button>
            </div>
          </div>
        </div>
      )}

      <h2 className="section-title mb-3">投稿タイトル</h2>

      {titles.length === 0 ? (
        <div className="empty-state">
          <p className="text-gray-400">まだ投稿がありません</p>
        </div>
      ) : (
        <div className="space-y-2">
          {titles.map((title) => (
            <TitleCard
              key={title.id}
              title={title}
              currentUserId={currentUserId}
              initialLiked={likedIds.has(title.id)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
