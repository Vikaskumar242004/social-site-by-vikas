import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

export function useFollow() {
  const [following, setFollowing] = useState<Set<string>>(new Set())
  const [followers, setFollowers] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchFollowData()
  }, [])

  const fetchFollowData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Get who the user is following
    const { data: followingData } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', user.id)

    // Get who follows the user
    const { data: followersData } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('following_id', user.id)

    setFollowing(new Set(followingData?.map(f => f.following_id) || []))
    setFollowers(new Set(followersData?.map(f => f.follower_id) || []))
  }

  const followUser = async (userId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: user.id,
        following_id: userId
      })

    if (!error) {
      setFollowing(prev => new Set([...prev, userId]))
      
      // Create notification
      await supabase
        .from('notifications')
        .insert({
          user_id: userId,
          type: 'follow',
          content: `${user.email} started following you`,
          related_id: user.id
        })
    }
  }

  const unfollowUser = async (userId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', user.id)
      .eq('following_id', userId)

    if (!error) {
      setFollowing(prev => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    }
  }

  const isFollowing = (userId: string) => following.has(userId)

  return {
    following,
    followers,
    followUser,
    unfollowUser,
    isFollowing,
    refetch: fetchFollowData
  }
}