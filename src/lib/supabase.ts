import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// 型定義
export type Profile = {
  id: string
  username: string
  created_at: string
}

export type Title = {
  id: string
  user_id: string | null
  title: string
  genre: string
  is_anonymous: boolean
  created_at: string
  profiles?: Profile
  like_count?: number
}

export type Like = {
  id: string
  user_id: string
  title_id: string
  created_at: string
}

export type Notification = {
  id: string
  user_id: string
  type: 'like'
  title_id: string
  from_user_id: string
  read: boolean
  created_at: string
  from_user?: Profile
  titles?: Title
}
