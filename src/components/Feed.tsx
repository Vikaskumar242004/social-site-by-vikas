import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CreatePost } from './CreatePost'
import { PostCard } from './PostCard'
import { RecommendedUsers } from './RecommendedUsers'
import { usePosts } from '../hooks/usePosts'
import { Post } from '../lib/supabase'
import { RecommendationEngine } from '../utils/recommendations'
import { useAuth } from '../hooks/useAuth'

export function Feed() {
  const { posts, loading } = usePosts()
  const { user } = useAuth()
  const [recommendedPosts, setRecommendedPosts] = useState<Post[]>([])

  useEffect(() => {
    if (user) {
      loadRecommendations()
    }
  }, [user])

  const loadRecommendations = async () => {
    if (!user) return
    
    try {
      const recommended = await RecommendationEngine.getRecommendedPosts(user.id)
      setRecommendedPosts(recommended)
    } catch (error) {
      console.error('Error loading recommendations:', error)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-24"></div>
                  <div className="h-3 bg-gray-200 rounded w-32"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
              <div className="w-full h-64 bg-gray-200 rounded-lg mt-4"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Main Feed */}
      <div className="lg:col-span-3">
        <div className="space-y-6">
          <CreatePost />
          
          {posts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  📱
                </motion.div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to SocialFlow!</h3>
              <p className="text-gray-600">Start by creating your first post or following some users.</p>
            </div>
          ) : (
            <motion.div layout className="space-y-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </motion.div>
          )}

          {/* Recommended Posts Section */}
          {recommendedPosts.length > 0 && (
            <div className="border-t pt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recommended for You</h2>
              <div className="space-y-6">
                {recommendedPosts.map((post) => (
                  <PostCard key={`rec-${post.id}`} post={post} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div className="lg:col-span-1">
        <div className="sticky top-20 space-y-6">
          <RecommendedUsers />
          
          {/* Trending Topics */}
          <div className="bg-white rounded-xl p-6 border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Trending Topics</h3>
            <div className="space-y-3">
              {['#Technology', '#Design', '#React', '#AI', '#WebDev'].map((topic) => (
                <div key={topic} className="flex items-center justify-between">
                  <span className="text-blue-600 hover:text-blue-700 cursor-pointer font-medium">
                    {topic}
                  </span>
                  <span className="text-sm text-gray-500">
                    {Math.floor(Math.random() * 100) + 10}k posts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}