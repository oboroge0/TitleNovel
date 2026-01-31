"use client";

import Link from "next/link";
import { Title } from "@/lib/supabase";
import LikeButton from "./LikeButton";

type Props = {
  title: Title;
  currentUserId?: string;
  initialLiked?: boolean;
  rank?: number;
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

export default function TitleCard({ title, currentUserId, initialLiked = false, rank }: Props) {
  const genreClass = genreStyles[title.genre] || genreStyles["その他"];
  const createdAt = new Date(title.created_at).toLocaleDateString("ja-JP", {
    month: "short",
    day: "numeric",
  });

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
            {title.profiles && (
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

        <div className="flex-shrink-0">
          <LikeButton
            titleId={title.id}
            initialCount={title.like_count || 0}
            initialLiked={initialLiked}
            currentUserId={currentUserId}
          />
        </div>
      </div>
    </article>
  );
}
