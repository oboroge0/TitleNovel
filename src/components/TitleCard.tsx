"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient, Title } from "@/lib/supabase";
import LikeButton from "./LikeButton";

type Props = {
  title: Title;
  currentUserId?: string;
  initialLiked?: boolean;
  rank?: number;
  onDelete?: (id: string) => void;
};

const genreStyles: Record<string, string> = {
  "ファンタジー": "bg-violet-100 text-violet-700",
  "恋愛": "bg-pink-100 text-pink-700",
  "SF": "bg-sky-100 text-sky-700",
  "ホラー": "bg-slate-200 text-slate-700",
  "コメディ": "bg-amber-100 text-amber-700",
  "ミステリー": "bg-emerald-100 text-emerald-700",
  "その他": "bg-gray-100 text-gray-600",
};

const rankStyles = [
  "bg-yellow-400 text-yellow-900",
  "bg-gray-300 text-gray-700",
  "bg-orange-300 text-orange-800",
];

export default function TitleCard({ title, currentUserId, initialLiked = false, rank, onDelete }: Props) {
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const supabase = createClient();

  const genreClass = genreStyles[title.genre] || genreStyles["その他"];
  const createdAt = new Date(title.created_at).toLocaleDateString("ja-JP", {
    month: "short",
    day: "numeric",
  });

  const isOwner = currentUserId && title.user_id && currentUserId === title.user_id;

  const handleDelete = async () => {
    if (!confirm("この投稿を削除しますか？")) return;

    setDeleting(true);
    try {
      const { error } = await supabase.from("titles").delete().eq("id", title.id);
      if (error) throw error;
      setDeleted(true);
      onDelete?.(title.id);
    } catch (error) {
      console.error("Delete error:", error);
      alert("削除に失敗しました");
    } finally {
      setDeleting(false);
    }
  };

  if (deleted) return null;

  return (
    <article className="card group">
      <div className="flex gap-3">
        {rank !== undefined && (
          <div
            className={`w-7 h-7 rounded-md flex items-center justify-center text-sm font-bold flex-shrink-0 ${
              rank < 3 ? rankStyles[rank] : "bg-gray-100 text-gray-500"
            }`}
          >
            {rank + 1}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h2 className="text-base leading-relaxed text-gray-900 break-words">
            {title.title}
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
            <span className={`genre-badge ${genreClass}`}>
              {title.genre}
            </span>
            {title.is_anonymous ? (
              <span className="text-gray-400">匿名</span>
            ) : title.profiles && (
              <Link
                href={`/user/${title.user_id}`}
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                {title.profiles.username}
              </Link>
            )}
            <span className="text-gray-400">{createdAt}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <LikeButton
            titleId={title.id}
            initialCount={title.like_count || 0}
            initialLiked={initialLiked}
            currentUserId={currentUserId}
          />
          {isOwner && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label="削除"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
