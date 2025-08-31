import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Profile = {
  id: string
  username: string
  full_name: string
  avatar_url: string
  bio: string
  created_at: string
}

export type Post = {
  id: string
  user_id: string
  content: string
  image_url: string
  created_at: string
  profile?: Profile
  likes_count?: number
  comments_count?: number
  is_liked?: boolean
}

export type Like = {
  id: string
  post_id: string
  user_id: string
  created_at: string
}

export type Comment = {
  id: string
  post_id: string
  user_id: string
  content: string
  created_at: string
  profile?: Profile
}

export type Follow = {
  id: string
  follower_id: string
  following_id: string
  created_at: string
}

export type Notification = {
  id: string
  user_id: string
  type: string
  content: string
  read: boolean
  related_id?: string
  created_at: string
}

export type Message = {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  read: boolean
  created_at: string
  sender?: Profile
  receiver?: Profile
}