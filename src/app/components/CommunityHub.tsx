'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  Users, 
  Heart, 
  MessageCircle, 
  Share, 
  Plus,
  Search,
  Filter,
  Crown,
  Award,
  Link,
  Copy,
  Check
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase } from '@/app/lib/supabase'
import { generateCompatibilityQuestions } from '@/app/lib/utils'
import toast from 'react-hot-toast'

interface CommunityHubProps {
  onBack: () => void
}

interface Connection {
  id: string
  connected_user: {
    id: string
    full_name: string
    nickname: string
    avatar_url?: string
    level: number
    crystals: number
  }
  connection_type: 'friend' | 'community' | 'couple'
  status: 'pending' | 'accepted' | 'blocked'
  compatibility_score?: number
  created_at: string
}

interface CompatibilitySession {
  id: string
  session_link: string
  status: 'waiting' | 'in_progress' | 'completed'
  compatibility_analysis?: any
  created_at: string
}

export default function CommunityHub({ onBack }: CommunityHubProps) {
  const { user, profile } = useAuth()
  const [activeTab, setActiveTab] = useState<'connections' | 'compatibility' | 'search'>('connections')
  const [connections, setConnections] = useState<Connection[]>([])
  const [compatibilitySessions, setCompatibilitySessions] = useState<CompatibilitySession[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [copiedLink, setCopiedLink] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      loadCommunityData()
    }
  }, [user])

  const loadCommunityData = async () => {
    try {
      // Load connections
      const { data: connectionsData, error: connectionsError } = await supabase
        .from('user_connections')
        .select(`
          id,
          connection_type,
          status,
          compatibility_score,
          created_at,
          connected_user:users!user_connections_connected_user_id_fkey (
            id,
            full_name,
            nickname,
            avatar_url,
            level,
            crystals
          )
        `)
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })

      if (connectionsError) throw connectionsError
      setConnections((connectionsData || []) as any)

      // Load compatibility sessions
      const { data: sessionsData, error: sessionsError } = await supabase
        .from('compatibility_sessions')
        .select('*')
        .or(`user1_id.eq.${user!.id},user2_id.eq.${user!.id}`)
        .order('created_at', { ascending: false })

      if (sessionsError) throw sessionsError
      setCompatibilitySessions(sessionsData || [])

    } catch (error) {
      console.error('Error loading community data:', error)
      toast.error('Failed to load community data')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    try {
      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, nickname, avatar_url, level, crystals')
        .ilike('nickname', `%${searchQuery}%`)
        .neq('id', user!.id)
        .limit(10)

      if (error) throw error
      setSearchResults(data || [])
    } catch (error) {
      console.error('Error searching users:', error)
      toast.error('Failed to search users')
    }
  }

  const handleSendConnectionRequest = async (targetUserId: string, connectionType: 'friend' | 'community') => {
    try {
      const { error } = await supabase
        .from('user_connections')
        .insert({
          user_id: user!.id,
          connected_user_id: targetUserId,
          connection_type: connectionType,
          status: 'pending'
        } as any)

      if (error) throw error
      toast.success('Connection request sent!')
      
    } catch (error) {
      console.error('Error sending connection request:', error)
      toast.error('Failed to send connection request')
    }
  }

  const createCompatibilitySession = async () => {
    if (!user) return

    setCreating(true)
    try {
      const sessionLink = `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const questions = generateCompatibilityQuestions()

      const { data, error } = await supabase
        .from('compatibility_sessions')
        .insert({
          session_link: sessionLink,
          user1_id: user.id,
          questions,
          status: 'waiting',
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
        } as any)
        .select()
        .single()

      if (error) throw error

      setCompatibilitySessions(prev => [data, ...prev])
      toast.success('Compatibility session created!')
      
    } catch (error) {
      console.error('Error creating compatibility session:', error)
      toast.error('Failed to create compatibility session')
    } finally {
      setCreating(false)
    }
  }

  const copyCompatibilityLink = async (sessionLink: string) => {
    const url = `${window.location.origin}/compatibility/${sessionLink}`
    
    try {
      await navigator.clipboard.writeText(url)
      setCopiedLink(sessionLink)
      setTimeout(() => setCopiedLink(null), 2000)
      toast.success('Link copied to clipboard!')
    } catch (error) {
      toast.error('Failed to copy link')
    }
  }

  const tabs = [
    { id: 'connections', name: 'Connections', icon: Users },
    { id: 'compatibility', name: 'Compatibility', icon: Heart },
    { id: 'search', name: 'Search', icon: Search }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="flex items-center space-x-3 max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">Community</h1>
            <p className="text-sm text-gray-600">Connect and grow together</p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="glass backdrop-blur-xl border-b border-white/20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex space-x-1 py-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-2xl transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-white/20'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-8 max-w-6xl mx-auto">
        {activeTab === 'connections' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Connections</h2>
              <p className="text-gray-600">Friends and community members on your journey</p>
            </div>

            {connections.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {connections.map((connection, index) => (
                  <motion.div
                    key={connection.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass liquid-morph p-6 hover:glass-strong transition-all duration-300"
                  >
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        {connection.connected_user.avatar_url ? (
                          <img 
                            src={connection.connected_user.avatar_url} 
                            alt="Avatar" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-semibold">
                            {connection.connected_user.full_name?.charAt(0) || 'U'}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {connection.connected_user.full_name}
                        </h3>
                        <p className="text-sm text-purple-600">
                          @{connection.connected_user.nickname}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <Crown className="w-4 h-4 text-yellow-500" />
                        <span>Level {connection.connected_user.level}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Award className="w-4 h-4 text-purple-500" />
                        <span>{connection.connected_user.crystals}</span>
                      </div>
                    </div>

                    {connection.compatibility_score && (
                      <div className="mt-3 p-3 bg-gradient-to-r from-pink-100 to-purple-100 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700">Compatibility</span>
                          <span className="text-lg font-bold text-purple-600">
                            {connection.compatibility_score}%
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex space-x-2">
                      <button className="flex-1 py-2 px-4 glass liquid-morph rounded-xl text-sm font-medium text-gray-700 hover:bg-white/30 transition-colors">
                        <MessageCircle className="w-4 h-4 inline mr-1" />
                        Message
                      </button>
                      <button className="py-2 px-4 glass liquid-morph rounded-xl text-gray-700 hover:bg-white/30 transition-colors">
                        <Share className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">No connections yet</h3>
                <p className="text-gray-500 mb-6">Start by searching for other community members</p>
                <button
                  onClick={() => setActiveTab('search')}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300"
                >
                  Find People
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'compatibility' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Compatibility Challenge</h2>
              <p className="text-gray-600">Create sessions to explore connections with friends or partners</p>
            </div>

            {/* Create new session */}
            <div className="glass liquid-morph p-8 rounded-3xl text-center">
              <Heart className="w-16 h-16 text-pink-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Create Compatibility Session</h3>
              <p className="text-gray-600 mb-6">
                Generate a link to share with someone special. You'll both answer questions privately, 
                then see each other's responses along with an AI compatibility analysis.
              </p>
              
              <button
                onClick={createCompatibilitySession}
                disabled={creating}
                className="bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-4 rounded-3xl font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center space-x-3 mx-auto"
              >
                {creating ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Plus className="w-5 h-5" />
                )}
                <span>{creating ? 'Creating...' : 'Create Session'}</span>
              </button>
            </div>

            {/* Existing sessions */}
            {compatibilitySessions.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Your Sessions</h3>
                
                {compatibilitySessions.map((session, index) => (
                  <motion.div
                    key={session.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass liquid-morph p-6 rounded-2xl"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-800">Compatibility Session</h4>
                        <p className="text-sm text-gray-600">
                          Created {new Date(session.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        session.status === 'completed' 
                          ? 'bg-green-100 text-green-700'
                          : session.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {session.status}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => copyCompatibilityLink(session.session_link)}
                        className="flex-1 flex items-center justify-center space-x-2 py-2 px-4 glass liquid-morph rounded-xl hover:bg-white/30 transition-colors"
                      >
                        {copiedLink === session.session_link ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span className="text-sm font-medium">
                          {copiedLink === session.session_link ? 'Copied!' : 'Copy Link'}
                        </span>
                      </button>

                      {session.status === 'completed' && session.compatibility_analysis && (
                        <button className="py-2 px-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-sm font-semibold">
                          View Results
                        </button>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'search' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Find Community Members</h2>
              <p className="text-gray-600">Search by nickname to connect with other women on their growth journey</p>
            </div>

            {/* Search */}
            <div className="glass liquid-morph p-6 rounded-3xl">
              <div className="flex space-x-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by nickname..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="w-full pl-12 pr-4 py-3 glass liquid-morph border-0 rounded-2xl placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all"
                  />
                </div>
                <button
                  onClick={handleSearch}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold hover:shadow-lg transition-all duration-300"
                >
                  Search
                </button>
              </div>
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">Search Results</h3>
                
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {searchResults.map((result, index) => (
                    <motion.div
                      key={result.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="glass liquid-morph p-6 hover:glass-strong transition-all duration-300"
                    >
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                          {result.avatar_url ? (
                            <img 
                              src={result.avatar_url} 
                              alt="Avatar" 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-white font-semibold">
                              {result.full_name?.charAt(0) || 'U'}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800">{result.full_name}</h3>
                          <p className="text-sm text-purple-600">@{result.nickname}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-sm mb-4">
                        <div className="flex items-center space-x-2">
                          <Crown className="w-4 h-4 text-yellow-500" />
                          <span>Level {result.level}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Award className="w-4 h-4 text-purple-500" />
                          <span>{result.crystals}</span>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleSendConnectionRequest(result.id, 'friend')}
                          className="flex-1 py-2 px-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl text-sm font-semibold hover:shadow-lg transition-all duration-300"
                        >
                          Connect
                        </button>
                        <button
                          onClick={() => handleSendConnectionRequest(result.id, 'community')}
                          className="py-2 px-3 glass liquid-morph rounded-xl text-sm font-medium text-gray-700 hover:bg-white/30 transition-colors"
                        >
                          Follow
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {searchQuery && searchResults.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">No users found with that nickname</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}