'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Edit3, 
  Camera, 
  Award, 
  Zap, 
  Clock, 
  TrendingUp,
  Star,
  Crown,
  Target,
  Calendar,
  BarChart3,
  Heart,
  Sparkles,
  Home,
  Briefcase,
  Users
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase } from '@/app/lib/supabase'
import { 
  formatDuration, 
  calculateLevel, 
  getExperienceForNextLevel, 
  getSubscriptionTierInfo,
  formatCrystals
} from '@/app/lib/utils'
import toast from 'react-hot-toast'

interface UserProfileProps {
  onBack: () => void
  onStartAssessment: () => void
}

interface Achievement {
  id: string
  achievement_name: string
  description: string
  crystals_awarded: number
  unlocked_at: string
  is_milestone: boolean
}

interface AssessmentResult {
  id: string
  assessment: {
    title: string
    category: string
  }
  score: number
  completed_at: string
  crystals_earned: number
}

export default function UserProfile({ onBack, onStartAssessment }: UserProfileProps) {
  const { user, profile, updateProfile, signOut } = useAuth()
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [recentAssessments, setRecentAssessments] = useState<AssessmentResult[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    full_name: profile?.full_name || '',
    nickname: profile?.nickname || ''
  })

  useEffect(() => {
    if (user) {
      loadUserData()
    }
  }, [user])

  const loadUserData = async () => {
    try {
      // Load achievements
      const { data: achievementsData, error: achievementsError } = await supabase
        .from('user_achievements')
        .select('*')
        .eq('user_id', user!.id)
        .order('unlocked_at', { ascending: false })
        .limit(10)

      if (achievementsError) throw achievementsError
      setAchievements(achievementsData || [])

      // Load recent assessments
      const { data: assessmentsData, error: assessmentsError } = await supabase
        .from('assessment_results')
        .select(`
          id,
          score,
          completed_at,
          crystals_earned,
          assessments (
            title,
            category
          )
        `)
        .eq('user_id', user!.id)
        .order('completed_at', { ascending: false })
        .limit(5)

      if (assessmentsError) throw assessmentsError
      setRecentAssessments((assessmentsData || []).map((item: any) => ({
        ...item,
        assessment: item.assessments
      })))

    } catch (error) {
      console.error('Error loading user data:', error)
      toast.error('Failed to load profile data')
    }
  }

  const handleSaveProfile = async () => {
    try {
      await updateProfile({
        full_name: editForm.full_name,
        nickname: editForm.nickname
      })
      setIsEditing(false)
      toast.success('Profile updated successfully!')
    } catch (error) {
      console.error('Error updating profile:', error)
    }
  }

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      // Upload to Supabase storage
      const fileExt = file.name.split('.').pop()
      const fileName = `${user!.id}/avatar.${fileExt}`

      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true })

      if (error) throw error

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      // Update profile
      await updateProfile({ avatar_url: publicUrl })
      toast.success('Avatar updated successfully!')

    } catch (error) {
      console.error('Error uploading avatar:', error)
      toast.error('Failed to upload avatar')
    }
  }

  if (!profile) return null

  const currentLevel = profile.level
  const nextLevel = currentLevel + 1
  const experienceForNext = getExperienceForNextLevel(nextLevel)
  const progressToNext = (profile.experience_points % (currentLevel * currentLevel * 100)) / (experienceForNext - (currentLevel * currentLevel * 100)) * 100

  const subscriptionInfo = getSubscriptionTierInfo(profile.subscription_tier)

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="flex items-center space-x-3 max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">Your Profile</h1>
            <p className="text-sm text-gray-600">Track your transformation journey</p>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <Edit3 className="w-5 h-5 text-gray-700" />
          </button>
        </div>
      </header>

      <div className="px-4 py-8 max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="glass liquid-morph p-8 rounded-3xl mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
            {/* Avatar */}
            <div className="relative">
              <div className="w-32 h-32 rounded-3xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                {profile.avatar_url ? (
                  <img 
                    src={profile.avatar_url} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl font-bold text-white">
                    {profile.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                  </span>
                )}
              </div>
              
              <label className="absolute bottom-2 right-2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
                <Camera className="w-5 h-5 text-gray-600" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Profile Info */}
            <div className="flex-1 text-center md:text-left">
              {isEditing ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editForm.full_name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="Full Name"
                    className="w-full px-4 py-2 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  <input
                    type="text"
                    value={editForm.nickname}
                    onChange={(e) => setEditForm(prev => ({ ...prev, nickname: e.target.value }))}
                    placeholder="Nickname"
                    className="w-full px-4 py-2 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  <div className="flex space-x-3">
                    <button
                      onClick={handleSaveProfile}
                      className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold text-sm"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 glass liquid-morph text-gray-700 rounded-xl text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">
                    {profile.full_name || 'Welcome!'}
                  </h2>
                  {profile.nickname && (
                    <p className="text-lg text-purple-600 mb-2">@{profile.nickname}</p>
                  )}
                  <p className="text-gray-600 mb-4">{profile.personality_type || 'Complete your assessment to discover your type'}</p>
                  
                  {/* Level and XP */}
                  <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-8">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Crown className="w-5 h-5 text-yellow-500" />
                        <span className="text-lg font-semibold">Level {currentLevel}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Award className="w-5 h-5 text-purple-500" />
                        <span className="font-semibold">{formatCrystals(profile.crystals)} crystals</span>
                      </div>
                    </div>
                    
                    <div className="flex-1 max-w-xs">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Level {currentLevel}</span>
                        <span>Level {nextLevel}</span>
                      </div>
                      <div className="w-full bg-white/30 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progressToNext}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {profile.experience_points} / {experienceForNext} XP
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass liquid-morph p-6 text-center">
            <Clock className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">{profile.minutes_remaining}</div>
            <div className="text-sm text-gray-600">Minutes Left</div>
          </div>

          <div className="glass liquid-morph p-6 text-center">
            <BarChart3 className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">{profile.total_sessions}</div>
            <div className="text-sm text-gray-600">Sessions</div>
          </div>

          <div className="glass liquid-morph p-6 text-center">
            <TrendingUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">{profile.streak_count}</div>
            <div className="text-sm text-gray-600">Day Streak</div>
          </div>

          <div className="glass liquid-morph p-6 text-center">
            <Target className="w-8 h-8 text-orange-500 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-800">{profile.focus_areas.length}</div>
            <div className="text-sm text-gray-600">Focus Areas</div>
          </div>
        </div>

        {/* Subscription Info */}
        <div className="glass liquid-morph p-6 rounded-3xl mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-800">Subscription</h3>
            <div className={`px-4 py-2 rounded-xl font-semibold text-sm ${
              profile.subscription_tier === 'transformation' 
                ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
                : profile.subscription_tier === 'growth'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                  : 'bg-gray-200 text-gray-700'
            }`}>
              {subscriptionInfo.name}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Minutes Remaining</span>
                <span className="font-semibold text-gray-800">{profile.minutes_remaining}</span>
              </div>
              <div className="w-full bg-white/30 rounded-full h-2 mb-4">
                <div 
                  className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full"
                  style={{ 
                    width: `${(profile.minutes_remaining / subscriptionInfo.minutes) * 100}%` 
                  }}
                />
              </div>
              
              {profile.minutes_remaining <= 10 && (
                <button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300">
                  Upgrade Plan
                </button>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Plan</span>
                <span className="font-semibold">{subscriptionInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span className={`font-semibold ${
                  profile.subscription_status === 'active' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {profile.subscription_status}
                </span>
              </div>
              {profile.subscription_expires_at && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Expires</span>
                  <span className="font-semibold">
                    {new Date(profile.subscription_expires_at).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Achievements */}
        {achievements.length > 0 && (
          <div className="glass liquid-morph p-6 rounded-3xl mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
              <Award className="w-6 h-6 text-yellow-500 mr-2" />
              Recent Achievements
            </h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              {achievements.slice(0, 4).map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-2xl ${
                    achievement.is_milestone 
                      ? 'bg-gradient-to-br from-yellow-400 to-orange-400 text-white'
                      : 'bg-white/30'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      achievement.is_milestone ? 'bg-white/20' : 'bg-gradient-to-br from-purple-500 to-pink-500'
                    }`}>
                      {achievement.is_milestone ? (
                        <Crown className="w-5 h-5 text-white" />
                      ) : (
                        <Star className="w-5 h-5 text-white" />
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h4 className={`font-semibold ${achievement.is_milestone ? 'text-white' : 'text-gray-800'}`}>
                        {achievement.achievement_name}
                      </h4>
                      <p className={`text-sm ${achievement.is_milestone ? 'text-white/80' : 'text-gray-600'}`}>
                        +{achievement.crystals_awarded} crystals
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Assessment History */}
        {recentAssessments.length > 0 && (
          <div className="glass liquid-morph p-6 rounded-3xl mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                <BarChart3 className="w-6 h-6 text-blue-500 mr-2" />
                Recent Assessments
              </h3>
              <button
                onClick={onStartAssessment}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg transition-all duration-300"
              >
                Take Assessment
              </button>
            </div>
            
            <div className="space-y-4">
              {recentAssessments.map((result, index) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-white/30 rounded-2xl"
                >
                  <div>
                    <h4 className="font-semibold text-gray-800">{result.assessment.title}</h4>
                    <p className="text-sm text-gray-600">{result.assessment.category}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(result.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-purple-600">{result.score}%</div>
                    <div className="text-sm text-gray-600">+{result.crystals_earned} crystals</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Focus Areas */}
        {profile.focus_areas.length > 0 && (
          <div className="glass liquid-morph p-6 rounded-3xl mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-6">Your Focus Areas</h3>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {profile.focus_areas.map((areaId, index) => {
                const area = focusAreas.find(a => a.id === areaId)
                if (!area) return null
                
                return (
                  <motion.div
                    key={areaId}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-2xl bg-gradient-to-br ${area.color} text-white`}
                  >
                    <div className="flex items-center space-x-3">
                      <area.icon className="w-6 h-6" />
                      <div>
                        <h4 className="font-semibold">{area.name}</h4>
                        <p className="text-sm text-white/80">Active focus</p>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={onStartAssessment}
            className="glass liquid-morph p-6 rounded-2xl hover:bg-white/30 transition-all duration-300 text-left group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">Take Assessment</h4>
                <p className="text-sm text-gray-600">Discover new insights about yourself</p>
              </div>
            </div>
          </button>

          <button
            onClick={signOut}
            className="glass liquid-morph p-6 rounded-2xl hover:bg-red-50 transition-all duration-300 text-left group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <ArrowLeft className="w-6 h-6 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">Sign Out</h4>
                <p className="text-sm text-gray-600">End your current session</p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}

// Focus areas definition (should be imported from a shared file)
const focusAreas = [
  {
    id: 'relationships',
    name: 'Relationships & Connection',
    icon: Heart,
    color: 'from-pink-400 to-rose-400'
  },
  {
    id: 'wellness',
    name: 'Health & Wellness',
    icon: Sparkles,
    color: 'from-green-400 to-emerald-400'
  },
  {
    id: 'self_esteem',
    name: 'Self-Esteem & Identity',
    icon: Star,
    color: 'from-purple-400 to-indigo-400'
  },
  {
    id: 'family',
    name: 'Family Dynamics',
    icon: Home,
    color: 'from-orange-400 to-red-400'
  },
  {
    id: 'career',
    name: 'Career & Self-Development',
    icon: Briefcase,
    color: 'from-blue-400 to-cyan-400'
  },
  {
    id: 'community',
    name: 'Community & Belonging',
    icon: Users,
    color: 'from-indigo-400 to-purple-400'
  }
]