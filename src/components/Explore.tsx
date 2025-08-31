import React, { useState, useEffect } from 'react'
import { Search, TrendingUp, Hash } from 'lucide-react'
import { motion } from 'framer-motion'
import { PostCard } from './PostCard'
import { RecommendedUsers } from './RecommendedUsers'
import { Post } from '../lib/supabase'
import { RecommendationEngine } from '../utils/recommendations'
import { useAuth } from '../hooks/useAuth'

export function Explore() {
  const [searchTerm, setSearchTerm] = useState('')
  const [recommendedPosts, setRecommendedPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      loadRecommendations()
    }
  }, [user])

  const loadRecommendations = async () => {
    if (!user) return
    
    setLoading(true)
    try {
      const recommended = await RecommendationEngine.getRecommendedPosts(user.id, 20)
      setRecommendedPosts(recommended)
    } catch (error) {
      console.error('Error loading recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  const trendingTopics = [
    { tag: '#Technology', posts: 1240, trending: true },
    { tag: '#Design', posts: 890, trending: true },
    { tag: '#React', posts: 650, trending: false },
    { tag: '#AI', posts: 2100, trending: true },
    { tag: '#WebDev', posts: 780, trending: false },
    { tag: '#Innovation', posts: 420, trending: true }
  ]

  return (
    <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Main Content */}
      <div className="lg:col-span-3 space-y-6">
        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-md p-6 border border-gray-100"
        >
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search posts, people, or topics..."
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </div>
            <button className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium">
              Search
            </button>
          </div>
        </motion.div>

        {/* Recommended Posts */}
        <div>
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="text-orange-500" size={24} />
            <h2 className="text-xl font-semibold text-gray-900">Recommended for You</h2>
          </div>

          {loading ? (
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
          ) : recommendedPosts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                🎯
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No recommendations yet</h3>
              <p className="text-gray-600">Follow more users and interact with posts to see personalized recommendations.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {recommendedPosts.map((post) => (
                <PostCard key={`explore-${post.id}`} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar */}
      <div className="lg:col-span-1">
        <div className="sticky top-20 space-y-6">
          <RecommendedUsers />
          
          {/* Trending Topics */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl p-6 border border-gray-100"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Hash className="text-purple-500" size={20} />
              Trending Topics
            </h3>
            <div className="space-y-4">
              {trendingTopics.map((topic, index) => (
                <motion.div
                  key={topic.tag}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-blue-600 hover:text-blue-700 font-medium">
                        {topic.tag}
                      </span>
                      {topic.trending && (
                        <TrendingUp size={12} className="text-orange-500" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {topic.posts.toLocaleString()} posts
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}