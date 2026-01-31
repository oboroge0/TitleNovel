"use client";

import { useEffect, useState } from "react";
import { createClient, Title } from "@/lib/supabase";
import TitleCard from "@/components/TitleCard";

export default function Home() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id);

      const { data: titlesData } = await supabase
        .from("titles")
        .select(`*, profiles (id, username), likes (count)`)
        .order("created_at", { ascending: false })
        .limit(50);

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
  }, []);

  return (
    <div>
      <h1 className="page-title mb-4">新着タイトル</h1>

      {loading ? (
        <div className="loading-state">
          <div className="inline-block w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : titles.length === 0 ? (
        <div className="empty-state">
          <p className="text-gray-400 mb-2">まだタイトルがありません</p>
          <p className="text-sm text-gray-400">最初の投稿をしてみましょう</p>
        </div>
      ) : (
        <div className="space-y-2">
          {titles.map((title) => (
            <TitleCard
              key={title.id}
              title={title}
              currentUserId={currentUserId}
              initialLiked={likedIds.has(title.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
