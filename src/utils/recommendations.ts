import { supabase, Post } from '../lib/supabase'

export class RecommendationEngine {
  static async getRecommendedPosts(userId: string, limit: number = 10): Promise<Post[]> {
    // Get user's following list
    const { data: following } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId)

    const followingIds = following?.map(f => f.following_id) || []

    // Get user's liked posts for content-based filtering
    const { data: likedPosts } = await supabase
      .from('likes')
      .select('post_id')
      .eq('user_id', userId)

    const likedPostIds = likedPosts?.map(l => l.post_id) || []

    // Simple recommendation algorithm
    // 1. Posts from followed users (60% weight)
    // 2. Popular posts (posts with many likes) (30% weight)
    // 3. Recent posts (10% weight)

    const recommendations: Post[] = []

    // Get posts from followed users
    if (followingIds.length > 0) {
      const { data: followingPosts } = await supabase
        .from('posts')
        .select(`
          *,
          profile:profiles(*),
          likes(count),
          comments(count)
        `)
        .in('user_id', followingIds)
        .order('created_at', { ascending: false })
        .limit(Math.ceil(limit * 0.6))

      if (followingPosts) {
        recommendations.push(...followingPosts)
      }
    }

    // Get popular posts (high engagement)
    const { data: popularPosts } = await supabase
      .from('posts')
      .select(`
        *,
        profile:profiles(*),
        likes(count),
        comments(count)
      `)
      .not('user_id', 'eq', userId)
      .order('created_at', { ascending: false })
      .limit(50)

    if (popularPosts) {
      // Calculate engagement score
      const postsWithScore = popularPosts.map(post => ({
        ...post,
        engagement_score: (Array.isArray(post.likes) ? post.likes.length : 0) * 2 + 
                         (Array.isArray(post.comments) ? post.comments.length : 0) * 3
      }))

      // Sort by engagement and take top posts
      const topEngaging = postsWithScore
        .sort((a, b) => b.engagement_score - a.engagement_score)
        .slice(0, Math.ceil(limit * 0.3))

      recommendations.push(...topEngaging)
    }

    // Get recent posts to fill remaining slots
    const { data: recentPosts } = await supabase
      .from('posts')
      .select(`
        *,
        profile:profiles(*),
        likes(count),
        comments(count)
      `)
      .not('user_id', 'eq', userId)
      .order('created_at', { ascending: false })
      .limit(Math.ceil(limit * 0.1))

    if (recentPosts) {
      recommendations.push(...recentPosts)
    }

    // Remove duplicates and exclude already liked posts
    const uniqueRecommendations = recommendations
      .filter((post, index, self) => 
        index === self.findIndex(p => p.id === post.id) &&
        !likedPostIds.includes(post.id)
      )
      .slice(0, limit)

    return uniqueRecommendations
  }

  static async getRecommendedUsers(userId: string, limit: number = 5): Promise<any[]> {
    // Get users that current user's followers also follow
    const { data: following } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId)

    const followingIds = following?.map(f => f.following_id) || []
    followingIds.push(userId) // Exclude self

    // Find users followed by people you follow
    const { data: recommendations } = await supabase
      .from('follows')
      .select(`
        following_id,
        profiles!follows_following_id_fkey(*)
      `)
      .in('follower_id', followingIds.slice(0, followingIds.length - 1)) // Exclude self from follower_id check
      .not('following_id', 'in', `(${followingIds.join(',')})`)

    if (!recommendations) return []

    // Count frequency and return most recommended
    const userCounts = new Map()
    recommendations.forEach(rec => {
      const count = userCounts.get(rec.following_id) || 0
      userCounts.set(rec.following_id, count + 1)
    })

    const sortedRecommendations = Array.from(userCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([userId]) => recommendations.find(r => r.following_id === userId)?.profiles)
      .filter(Boolean)

    return sortedRecommendations
  }
}