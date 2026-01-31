"use client";

import { useEffect, useState } from "react";
import { createClient, Title } from "@/lib/supabase";
import TitleCard from "@/components/TitleCard";

type Period = "all" | "week" | "today";

const periods: { value: Period; label: string }[] = [
  { value: "all", label: "全期間" },
  { value: "week", label: "週間" },
  { value: "today", label: "今日" },
];

export default function RankingPage() {
  const [titles, setTitles] = useState<Title[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [currentUserId, setCurrentUserId] = useState<string | undefined>();
  const [period, setPeriod] = useState<Period>("all");
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUserId(user?.id);

      let query = supabase.from("titles").select(`*, profiles (id, username), likes (count)`);

      if (period === "today") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        query = query.gte("created_at", today.toISOString());
      } else if (period === "week") {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte("created_at", weekAgo.toISOString());
      }

      const { data: titlesData } = await query.limit(100);

      if (titlesData) {
        const sorted = titlesData
          .map((t: any) => ({ ...t, like_count: t.likes?.[0]?.count || 0 }))
          .sort((a: Title, b: Title) => (b.like_count || 0) - (a.like_count || 0));
        setTitles(sorted);
      }

      if (user) {
        const { data: likesData } = await supabase.from("likes").select("title_id").eq("user_id", user.id);
        if (likesData) setLikedIds(new Set(likesData.map(l => l.title_id)));
      }

      setLoading(false);
    };
    fetchData();
  }, [period]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="page-title">ランキング</h1>

        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {periods.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setPeriod(value)}
              className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                period === value
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="inline-block w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
        </div>
      ) : titles.length === 0 ? (
        <div className="empty-state">
          <p className="text-gray-400">この期間の投稿はありません</p>
        </div>
      ) : (
        <div className="space-y-2">
          {titles.map((title, index) => (
            <TitleCard
              key={title.id}
              title={title}
              currentUserId={currentUserId}
              initialLiked={likedIds.has(title.id)}
              rank={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
