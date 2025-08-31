import React, { useState } from 'react'
import { Edit3, Calendar, MapPin, Users, UserCheck } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { usePosts } from '../hooks/usePosts'
import { useFollow } from '../hooks/useFollow'
import { PostCard } from './PostCard'

export function Profile() {
  const { profile, updateProfile } = useAuth()
  const { posts } = usePosts()
  const { following, followers } = useFollow()
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    full_name: profile?.full_name || '',
    bio: profile?.bio || '',
    avatar_url: profile?.avatar_url || ''
  })

  const userPosts = posts.filter(post => post.user_id === profile?.id)

  const handleSave = async () => {
    const { error } = await updateProfile(editForm)
    if (!error) {
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditForm({
      full_name: profile?.full_name || '',
      bio: profile?.bio || '',
      avatar_url: profile?.avatar_url || ''
    })
    setIsEditing(false)
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden mb-6"
      >
        {/* Cover Photo */}
        <div className="h-48 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-400"></div>
        
        <div className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-end gap-6 -mt-20">
            {/* Profile Picture */}
            <div className="relative">
              <img
                src={profile?.avatar_url || `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=face`}
                alt={profile?.full_name || 'User'}
                className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-lg"
              />
            </div>
            
            {/* Profile Info */}
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Full Name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <input
                    type="url"
                    value={editForm.avatar_url}
                    onChange={(e) => setEditForm(prev => ({ ...prev, avatar_url: e.target.value }))}
                    placeholder="Avatar URL"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Bio"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    rows={3}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSave}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold text-gray-900">{profile?.full_name || 'User'}</h1>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
                    >
                      <Edit3 size={16} />
                      Edit Profile
                    </button>
                  </div>
                  <p className="text-gray-600 mb-2">@{profile?.username || 'user'}</p>
                  {profile?.bio && (
                    <p className="text-gray-800 mb-4 leading-relaxed">{profile.bio}</p>
                  )}
                  
                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      Joined {new Date(profile?.created_at || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6 mt-4">
                    <div className="flex items-center gap-2">
                      <Users size={16} className="text-gray-400" />
                      <span className="font-medium text-gray-900">{following.size}</span>
                      <span className="text-gray-600">Following</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <UserCheck size={16} className="text-gray-400" />
                      <span className="font-medium text-gray-900">{followers.size}</span>
                      <span className="text-gray-600">Followers</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* User Posts */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-900">Your Posts</h2>
        {userPosts.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
              📝
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
            <p className="text-gray-600">Share your first thought with the world!</p>
          </div>
        ) : (
          <div className="space-y-6">
            {userPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}