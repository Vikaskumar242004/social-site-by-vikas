import React, { useState } from 'react'
import { Image, Send, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { usePosts } from '../hooks/usePosts'
import { useAuth } from '../hooks/useAuth'

export function CreatePost() {
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [showImageInput, setShowImageInput] = useState(false)
  const [loading, setLoading] = useState(false)
  
  const { createPost } = usePosts()
  const { profile } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setLoading(true)
    const { error } = await createPost(content, imageUrl)
    
    if (!error) {
      setContent('')
      setImageUrl('')
      setShowImageInput(false)
    }
    setLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-md p-6 border border-gray-100"
    >
      <div className="flex gap-4">
        <img
          src={profile?.avatar_url || `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=48&h=48&fit=crop&crop=face`}
          alt={profile?.full_name || 'User'}
          className="w-12 h-12 rounded-full object-cover ring-2 ring-gray-100"
        />
        
        <div className="flex-1">
          <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full p-4 border border-gray-200 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors min-h-[100px]"
              maxLength={280}
            />

            {showImageInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Enter image URL..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowImageInput(false)
                      setImageUrl('')
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2"
                  >
                    <X size={18} />
                  </button>
                </div>
                
                {imageUrl && (
                  <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>
                )}
              </motion.div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowImageInput(!showImageInput)}
                  className="flex items-center gap-2 text-gray-500 hover:text-blue-500 transition-colors p-2 rounded-lg hover:bg-gray-50"
                >
                  <Image size={18} />
                </button>
                
                <span className="text-sm text-gray-400">
                  {content.length}/280
                </span>
              </div>

              <button
                type="submit"
                disabled={!content.trim() || loading}
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center gap-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={16} />
                    Post
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </motion.div>
  )
}