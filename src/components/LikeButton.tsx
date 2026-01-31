"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";

type Props = {
  titleId: string;
  initialCount: number;
  initialLiked: boolean;
  currentUserId?: string;
};

export default function LikeButton({ titleId, initialCount, initialLiked, currentUserId }: Props) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const handleClick = async () => {
    if (!currentUserId || loading) return;

    setLoading(true);
    try {
      if (liked) {
        await supabase.from("likes").delete().eq("user_id", currentUserId).eq("title_id", titleId);
        setCount(c => c - 1);
        setLiked(false);
      } else {
        await supabase.from("likes").insert({ user_id: currentUserId, title_id: titleId });
        setCount(c => c + 1);
        setLiked(true);
      }
    } catch (error) {
      console.error("Like error:", error);
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = !currentUserId || loading;

  return (
    <button
      onClick={handleClick}
      disabled={isDisabled}
      aria-label={liked ? "いいねを取り消す" : "いいね"}
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium
        transition-all duration-150
        ${liked
          ? "bg-red-50 text-red-600 hover:bg-red-100"
          : isDisabled
          ? "bg-gray-50 text-gray-400 cursor-not-allowed"
          : "bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-500"
        }
        ${loading ? "opacity-70" : ""}
      `}
    >
      <svg
        className={`w-4 h-4 ${liked ? "fill-current" : ""}`}
        fill={liked ? "currentColor" : "none"}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
      <span>{count}</span>
    </button>
  );
}
