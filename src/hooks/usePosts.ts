import { useEffect, useState } from 'react'
import { supabase, Post } from '../lib/supabase'

export function usePosts() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPosts()
    
    // Subscribe to real-time changes
    const subscription = supabase
      .channel('posts_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => {
        fetchPosts()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, () => {
        fetchPosts()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, () => {
        fetchPosts()
      })
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchPosts = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('posts')
      .select(`
        *,
        profile:profiles(*),
        likes(count),
        comments(count)
      `)
      .order('created_at', { ascending: false })

    // Get current user's likes
    const { data: { user } } = await supabase.auth.getUser()
    
    if (data && user) {
      const { data: userLikes } = await supabase
        .from('likes')
        .select('post_id')
        .eq('user_id', user.id)
      
      const likedPostIds = new Set(userLikes?.map(like => like.post_id))
      
      const postsWithLikes = data.map(post => ({
        ...post,
        likes_count: Array.isArray(post.likes) ? post.likes.length : 0,
        comments_count: Array.isArray(post.comments) ? post.comments.length : 0,
        is_liked: likedPostIds.has(post.id)
      }))
      
      setPosts(postsWithLikes)
    } else if (data) {
      const postsWithCounts = data.map(post => ({
        ...post,
        likes_count: Array.isArray(post.likes) ? post.likes.length : 0,
        comments_count: Array.isArray(post.comments) ? post.comments.length : 0,
        is_liked: false
      }))
      
      setPosts(postsWithCounts)
    }
    setLoading(false)
  }

  const createPost = async (content: string, imageUrl?: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: new Error('Not authenticated') }

    const { error } = await supabase
      .from('posts')
      .insert({
        user_id: user.id,
        content,
        image_url: imageUrl || ''
      })

    return { error }
  }

  const toggleLike = async (postId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: existingLike } = await supabase
      .from('likes')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', user.id)
      .single()

    if (existingLike) {
      await supabase.from('likes').delete().eq('id', existingLike.id)
    } else {
      await supabase.from('likes').insert({
        post_id: postId,
        user_id: user.id
      })
    }
  }

  const addComment = async (postId: string, content: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: new Error('Not authenticated') }

    const { error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: user.id,
        content
      })

    return { error }
  }

  return {
    posts,
    loading,
    createPost,
    toggleLike,
    addComment,
    refetch: fetchPosts
  }
}