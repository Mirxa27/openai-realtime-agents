'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Home, MessageCircle, BookOpen, Users, User, Award } from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'

interface MobileNavigationProps {
  onStartChat: () => void
  activeTab?: string
  onTabChange?: (tab: string) => void
}

export default function MobileNavigation({ onStartChat, activeTab = 'home', onTabChange }: MobileNavigationProps) {
  const { user, profile } = useAuth()

  const navigationItems = [
    {
      id: 'home',
      icon: Home,
      label: 'Home',
      action: () => onTabChange?.('home')
    },
    {
      id: 'chat',
      icon: MessageCircle,
      label: 'Chat',
      action: onStartChat,
      highlight: true
    },
    {
      id: 'resources',
      icon: BookOpen,
      label: 'Resources',
      action: () => onTabChange?.('resources')
    },
    {
      id: 'community',
      icon: Users,
      label: 'Community',
      action: () => onTabChange?.('community'),
      requiresAuth: true
    },
    {
      id: 'profile',
      icon: User,
      label: 'Profile',
      action: () => onTabChange?.('profile'),
      requiresAuth: true
    }
  ]

  // Filter navigation items based on auth status
  const visibleItems = navigationItems.filter(item => 
    !item.requiresAuth || user
  )

  return (
    <>
      {/* Mobile Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <div className="glass-strong backdrop-blur-xl border-t border-white/20">
          <div className="flex items-center justify-around py-2">
            {visibleItems.map((item, index) => (
              <motion.button
                key={item.id}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                onClick={item.action}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-300 ${
                  activeTab === item.id
                    ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20'
                    : 'hover:bg-white/10'
                } ${
                  item.highlight
                    ? 'relative'
                    : ''
                }`}
              >
                {item.highlight && (
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl opacity-90" />
                )}
                
                <item.icon 
                  className={`w-6 h-6 mb-1 relative z-10 ${
                    item.highlight 
                      ? 'text-white' 
                      : activeTab === item.id
                        ? 'text-purple-600'
                        : 'text-gray-600'
                  }`} 
                />
                
                <span 
                  className={`text-xs font-medium relative z-10 ${
                    item.highlight
                      ? 'text-white'
                      : activeTab === item.id
                        ? 'text-purple-600'
                        : 'text-gray-600'
                  }`}
                >
                  {item.label}
                </span>

                {/* Notification badge for chat */}
                {item.id === 'chat' && profile?.minutes_remaining && profile.minutes_remaining > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">•</span>
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Action Button for Voice Chat */}
      {user && profile && profile.minutes_remaining > 0 && (
        <motion.button
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring", 
            stiffness: 260, 
            damping: 20,
            delay: 0.5 
          }}
          onClick={onStartChat}
          className="fixed bottom-20 right-4 z-40 w-16 h-16 bg-gradient-to-br from-purple-600 to-pink-600 rounded-full shadow-2xl flex items-center justify-center md:hidden voice-pulse"
        >
          <MessageCircle className="w-8 h-8 text-white" />
          
          {/* Pulse rings */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 animate-ping opacity-20" />
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 animate-ping opacity-20" style={{ animationDelay: '0.5s' }} />
        </motion.button>
      )}

      {/* Desktop Navigation Enhancement */}
      <div className="hidden md:block fixed top-4 right-4 z-40">
        {user && profile && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass liquid-morph p-4 rounded-2xl"
          >
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-purple-600" />
                <span className="font-semibold text-purple-700">{profile.crystals}</span>
              </div>
              <div className="w-px h-6 bg-gray-300" />
              <div className="text-sm text-gray-600">
                Level {profile.level}
              </div>
              <div className="w-px h-6 bg-gray-300" />
              <div className="text-sm text-gray-600">
                {profile.minutes_remaining}min left
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  )
}