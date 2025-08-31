import React, { useEffect, useState } from 'react'
import { UserPlus } from 'lucide-react'
import { motion } from 'framer-motion'
import { Profile } from '../lib/supabase'
import { RecommendationEngine } from '../utils/recommendations'
import { useAuth } from '../hooks/useAuth'
import { useFollow } from '../hooks/useFollow'

export function RecommendedUsers() {
  const [recommendedUsers, setRecommendedUsers] = useState<Profile[]>([])
  const { user } = useAuth()
  const { followUser } = useFollow()

  useEffect(() => {
    if (user) {
      loadRecommendations()
    }
  }, [user])

  const loadRecommendations = async () => {
    if (!user) return
    
    try {
      const recommended = await RecommendationEngine.getRecommendedUsers(user.id)
      setRecommendedUsers(recommended)
    } catch (error) {
      console.error('Error loading user recommendations:', error)
    }
  }

  const handleFollow = async (userId: string) => {
    await followUser(userId)
    setRecommendedUsers(prev => prev.filter(user => user.id !== userId))
  }

  if (recommendedUsers.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Who to Follow</h3>
      <div className="space-y-4">
        {recommendedUsers.map((recommendedUser) => (
          <motion.div
            key={recommendedUser.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <img
                src={recommendedUser.avatar_url || `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face`}
                alt={recommendedUser.full_name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-gray-100"
              />
              <div>
                <h4 className="font-medium text-gray-900 text-sm">{recommendedUser.full_name}</h4>
                <p className="text-xs text-gray-500">@{recommendedUser.username}</p>
              </div>
            </div>
            
            <button
              onClick={() => handleFollow(recommendedUser.id)}
              className="bg-blue-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors flex items-center gap-1"
            >
              <UserPlus size={14} />
              Follow
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  )
}