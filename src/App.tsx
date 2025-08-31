import React, { useState } from 'react'
import { BrowserRouter as Router } from 'react-router-dom'
import { AuthForm } from './components/AuthForm'
import { Navbar } from './components/Navbar'
import { Feed } from './components/Feed'
import { Chat } from './components/Chat'
import { Notifications } from './components/Notifications'
import { Profile } from './components/Profile'
import { Explore } from './components/Explore'
import { useAuth } from './hooks/useAuth'

function App() {
  const [currentView, setCurrentView] = useState('feed')
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading SocialFlow...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'feed':
        return <Feed />
      case 'explore':
        return <Explore />
      case 'chat':
        return <Chat />
      case 'notifications':
        return <Notifications />
      case 'profile':
        return <Profile />
      default:
        return <Feed />
    }
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar currentView={currentView} onViewChange={setCurrentView} />
        <main className="pt-6">
          {renderCurrentView()}
        </main>
      </div>
    </Router>
  )
}

export default App