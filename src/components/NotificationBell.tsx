"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient, Notification } from "@/lib/supabase";

type Props = {
  userId: string;
};

export default function NotificationBell({ userId }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from("notifications")
      .select(`
        *,
        from_user:profiles!notifications_from_user_id_fkey(id, username),
        titles(id, title)
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (data) {
      setNotifications(data as any);
      setUnreadCount(data.filter((n: any) => !n.read).length);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();

    // リアルタイム購読
    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const markAsRead = async () => {
    if (unreadCount === 0) return;

    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleOpen = () => {
    setOpen(!open);
    if (!open && unreadCount > 0) {
      markAsRead();
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "たった今";
    if (minutes < 60) return `${minutes}分前`;
    if (hours < 24) return `${hours}時間前`;
    if (days < 7) return `${days}日前`;
    return date.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
  };

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="btn-ghost btn-sm relative"
        aria-label="通知"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden">
            <div className="px-4 py-2 border-b border-gray-100 font-medium text-sm text-gray-700">
              通知
            </div>
            <div className="max-h-80 overflow-y-auto">
              {loading ? (
                <div className="p-4 text-center text-gray-400 text-sm">
                  読み込み中...
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-4 text-center text-gray-400 text-sm">
                  通知はありません
                </div>
              ) : (
                notifications.map((n) => (
                  <Link
                    key={n.id}
                    href="/"
                    onClick={() => setOpen(false)}
                    className={`block px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-b-0 ${
                      !n.read ? "bg-blue-50/50" : ""
                    }`}
                  >
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">{(n as any).from_user?.username}</span>
                      さんが「{(n as any).titles?.title?.slice(0, 20)}
                      {((n as any).titles?.title?.length || 0) > 20 ? "..." : ""}」にいいねしました
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {formatTime(n.created_at)}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
