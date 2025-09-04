'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  Download, 
  Clock, 
  Heart, 
  Wind, 
  Sparkles,
  Filter,
  Search
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase } from '@/app/lib/supabase'
import toast from 'react-hot-toast'

interface WellnessResource {
  id: string
  title: string
  description: string
  resource_type: 'breathing' | 'meditation' | 'affirmation' | 'exercise'
  audio_url?: string
  duration_minutes: number
  category: string
  is_premium: boolean
  download_count: number
}

interface WellnessResourcesProps {
  onBack: () => void
}

export default function WellnessResources({ onBack }: WellnessResourcesProps) {
  const { user, profile } = useAuth()
  const [resources, setResources] = useState<WellnessResource[]>([])
  const [filteredResources, setFilteredResources] = useState<WellnessResource[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [playingResource, setPlayingResource] = useState<string | null>(null)
  const [downloadingResource, setDownloadingResource] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const categories = [
    { id: 'all', name: 'All Resources', icon: Sparkles },
    { id: 'breathing', name: 'Breathing', icon: Wind },
    { id: 'meditation', name: 'Meditation', icon: Heart },
    { id: 'affirmation', name: 'Affirmations', icon: Sparkles },
    { id: 'exercise', name: 'Exercises', icon: Heart }
  ]

  useEffect(() => {
    loadResources()
  }, [])

  useEffect(() => {
    filterResources()
  }, [resources, selectedCategory, searchQuery])

  const loadResources = async () => {
    try {
      const { data, error } = await supabase
        .from('wellness_resources')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      // Filter based on user subscription
      const filteredData = data.filter((resource: any) => {
        if (!resource.is_premium) return true
        return user && profile?.subscription_tier !== 'discovery'
      })

      setResources(filteredData)
    } catch (error) {
      console.error('Error loading wellness resources:', error)
      toast.error('Failed to load wellness resources')
      
      // Fallback to default resources
      setResources(getDefaultResources())
    } finally {
      setLoading(false)
    }
  }

  const filterResources = () => {
    let filtered = resources

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(resource => resource.resource_type === selectedCategory)
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(resource =>
        resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    setFilteredResources(filtered)
  }

  const handlePlay = async (resource: WellnessResource) => {
    if (playingResource === resource.id) {
      // Pause current
      audioRef.current?.pause()
      setPlayingResource(null)
    } else {
      // Play new resource
      if (audioRef.current) {
        audioRef.current.src = resource.audio_url || ''
        audioRef.current.play().catch(console.error)
        setPlayingResource(resource.id)
      }
    }
  }

  const handleDownload = async (resource: WellnessResource) => {
    if (!resource.audio_url) return

    setDownloadingResource(resource.id)
    try {
      // Create download link
      const link = document.createElement('a')
      link.href = resource.audio_url
      link.download = `${resource.title.replace(/\s+/g, '_')}.mp3`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Update download count
      await supabase
        .from('wellness_resources')
        .update({ download_count: resource.download_count + 1 } as any)
        .eq('id', resource.id)

      toast.success('Resource downloaded successfully!')
    } catch (error) {
      console.error('Error downloading resource:', error)
      toast.error('Failed to download resource')
    } finally {
      setDownloadingResource(null)
    }
  }

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'breathing': return Wind
      case 'meditation': return Heart
      case 'affirmation': return Sparkles
      case 'exercise': return Heart
      default: return Sparkles
    }
  }

  const getResourceColor = (type: string) => {
    switch (type) {
      case 'breathing': return 'from-blue-400 to-cyan-400'
      case 'meditation': return 'from-purple-400 to-indigo-400'
      case 'affirmation': return 'from-pink-400 to-rose-400'
      case 'exercise': return 'from-green-400 to-emerald-400'
      default: return 'from-gray-400 to-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="glass liquid-morph p-8 rounded-3xl text-center">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading wellness resources...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onEnded={() => setPlayingResource(null)}
        onError={() => {
          setPlayingResource(null)
          toast.error('Failed to play audio')
        }}
      />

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
            <h1 className="text-xl font-bold text-gray-800">Wellness Resources</h1>
            <p className="text-sm text-gray-600">Guided practices for mind, body, and soul</p>
          </div>
        </div>
      </header>

      <div className="px-4 py-8 max-w-6xl mx-auto">
        {/* Search and Filters */}
        <div className="glass liquid-morph p-6 rounded-3xl mb-8">
          <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 glass liquid-morph border-0 rounded-2xl placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all"
              />
            </div>

            {/* Category Filter */}
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all duration-300 ${
                    selectedCategory === category.id
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                      : 'glass liquid-morph text-gray-700 hover:bg-white/30'
                  }`}
                >
                  <category.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{category.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filteredResources.map((resource, index) => {
              const ResourceIcon = getResourceIcon(resource.resource_type)
              const resourceColor = getResourceColor(resource.resource_type)
              const isPlaying = playingResource === resource.id
              const isDownloading = downloadingResource === resource.id
              
              return (
                <motion.div
                  key={resource.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass liquid-morph p-6 hover:glass-strong transition-all duration-300 group"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${resourceColor} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <ResourceIcon className="w-6 h-6 text-white" />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {resource.is_premium && (
                        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                          Premium
                        </div>
                      )}
                      <div className="flex items-center space-x-1 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">{resource.duration_minutes}min</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover:text-purple-700 transition-colors">
                    {resource.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">
                    {resource.description}
                  </p>

                  {/* Category and Downloads */}
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span className="bg-purple-100 text-purple-600 px-2 py-1 rounded-full font-medium">
                      {resource.category}
                    </span>
                    <span>{resource.download_count} downloads</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-3">
                    {resource.audio_url && (
                      <button
                        onClick={() => handlePlay(resource)}
                        disabled={resource.is_premium && profile?.subscription_tier === 'discovery'}
                        className="flex-1 flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isPlaying ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5" />
                        )}
                        <span className="text-sm">
                          {isPlaying ? 'Pause' : 'Play'}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={() => handleDownload(resource)}
                      disabled={isDownloading || (resource.is_premium && profile?.subscription_tier === 'discovery')}
                      className="p-3 glass liquid-morph rounded-2xl hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isDownloading ? (
                        <div className="w-5 h-5 border-2 border-gray-400/30 border-t-gray-600 rounded-full animate-spin" />
                      ) : (
                        <Download className="w-5 h-5 text-gray-600" />
                      )}
                    </button>
                  </div>

                  {/* Premium lock message */}
                  {resource.is_premium && profile?.subscription_tier === 'discovery' && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                      <p className="text-xs text-yellow-700 text-center">
                        🔒 Upgrade to access this premium resource
                      </p>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {filteredResources.length === 0 && !loading && (
          <div className="text-center py-16">
            <Wind className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No resources found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        )}

        {/* Featured Practice */}
        <div className="mt-12 glass liquid-morph p-8 rounded-3xl text-center">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">
            Daily <span className="gradient-text">Mindfulness</span> Practice
          </h3>
          <p className="text-gray-600 mb-6">
            Start or end your day with a 5-minute breathing practice designed to center your mind and open your heart
          </p>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-3xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center space-x-3 mx-auto"
          >
            <Play className="w-6 h-6" />
            <span>Start 5-Minute Practice</span>
          </motion.button>
        </div>
      </div>
    </div>
  )
}

// Default resources when database is not available
function getDefaultResources(): WellnessResource[] {
  return [
    {
      id: '1',
      title: '4-7-8 Breathing Technique',
      description: 'A powerful breathing pattern to reduce anxiety and promote relaxation',
      resource_type: 'breathing',
      duration_minutes: 5,
      category: 'Stress Relief',
      is_premium: false,
      download_count: 1250
    },
    {
      id: '2',
      title: 'Morning Affirmations for Self-Love',
      description: 'Start your day with positive affirmations designed to boost self-esteem',
      resource_type: 'affirmation',
      duration_minutes: 8,
      category: 'Self-Esteem',
      is_premium: false,
      download_count: 890
    },
    {
      id: '3',
      title: 'Body Scan Meditation',
      description: 'A gentle guided meditation to connect with your body and release tension',
      resource_type: 'meditation',
      duration_minutes: 12,
      category: 'Mindfulness',
      is_premium: true,
      download_count: 567
    },
    {
      id: '4',
      title: 'Heart Coherence Practice',
      description: 'Synchronize your heart, mind, and emotions for optimal well-being',
      resource_type: 'breathing',
      duration_minutes: 10,
      category: 'Emotional Balance',
      is_premium: true,
      download_count: 432
    },
    {
      id: '5',
      title: 'Gentle Movement Flow',
      description: 'Mindful movement exercises to energize your body and calm your mind',
      resource_type: 'exercise',
      duration_minutes: 15,
      category: 'Physical Wellness',
      is_premium: false,
      download_count: 678
    },
    {
      id: '6',
      title: 'Arabic Healing Meditation',
      description: 'A culturally-sensitive meditation incorporating Islamic mindfulness practices',
      resource_type: 'meditation',
      duration_minutes: 20,
      category: 'Cultural Healing',
      is_premium: true,
      download_count: 234
    }
  ]
}