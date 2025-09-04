'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Mic, MessageCircle, Sparkles, Users, BookOpen, Award, Heart } from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { generateDailyAffirmation } from '@/app/lib/utils'
import AuthModal from './AuthModal'
import MobileNavigation from './MobileNavigation'

interface LandingPageProps {
  onStartChat: () => void
  onNavigate?: (view: string) => void
}

export default function LandingPage({ onStartChat, onNavigate }: LandingPageProps) {
  const { user, profile } = useAuth()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [dailyAffirmation, setDailyAffirmation] = useState('')

  useEffect(() => {
    setDailyAffirmation(generateDailyAffirmation(profile?.personality_type))
  }, [profile])

  const features = [
    {
      icon: Mic,
      title: 'Voice Conversations',
      description: 'Natural speech-to-speech conversations with your AI companion',
      color: 'from-purple-400 to-pink-400'
    },
    {
      icon: Sparkles,
      title: 'Narrative Identity Exploration',
      description: 'Discover and reshape your personal story for empowerment',
      color: 'from-blue-400 to-cyan-400'
    },
    {
      icon: Users,
      title: 'Community & Compatibility',
      description: 'Connect with others and explore relationships through AI-guided challenges',
      color: 'from-green-400 to-emerald-400'
    },
    {
      icon: BookOpen,
      title: 'Wellness Resources',
      description: 'Guided breathing practices and mindfulness exercises',
      color: 'from-orange-400 to-red-400'
    },
    {
      icon: Award,
      title: 'Gamified Growth',
      description: 'Earn crystals, unlock achievements, and track your transformation',
      color: 'from-indigo-400 to-purple-400'
    }
  ]

  const subscriptionTiers = [
    {
      name: 'Discovery',
      price: 'Free',
      minutes: 10,
      description: 'Perfect for exploring the platform',
      features: ['10 minutes with NewMe', '5 free assessments', 'Basic wellness resources'],
      popular: false
    },
    {
      name: 'Growth',
      price: '$22',
      minutes: 100,
      description: 'Accelerate your personal journey',
      features: ['100 minutes with NewMe', 'All assessments', 'Premium resources', 'Community access'],
      popular: true
    },
    {
      name: 'Transformation',
      price: '$222',
      minutes: 1000,
      description: 'Deep, sustained transformation',
      features: ['1000 minutes with NewMe', 'Priority support', 'Advanced analytics', 'Exclusive content'],
      popular: false
    }
  ]

  const handleGetStarted = () => {
    if (user) {
      onStartChat()
    } else {
      setAuthMode('signup')
      setShowAuthModal(true)
    }
  }

  const handleSignIn = () => {
    setAuthMode('signin')
    setShowAuthModal(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl floating" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl floating" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-indigo-400/10 to-purple-400/10 rounded-full blur-2xl floating" style={{ animationDelay: '4s' }} />
      </div>

      {/* Header */}
      <header className="relative z-10 px-4 py-6">
        <nav className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold gradient-text">Newomen</span>
          </div>
          
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="glass liquid-morph px-4 py-2 rounded-2xl">
                <span className="text-sm font-medium">
                  {profile?.crystals || 0} 💎 | Level {profile?.level || 1}
                </span>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {profile?.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <button
                onClick={handleSignIn}
                className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={handleGetStarted}
                className="glass liquid-morph px-6 py-2 rounded-2xl font-medium text-purple-700 hover:text-purple-800 transition-colors"
              >
                Get Started
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-10 px-4 pb-24">
        <div className="max-w-7xl mx-auto">
          {/* Hero Section */}
          <section className="text-center py-16 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-4xl mx-auto"
            >
              <h1 className="text-5xl lg:text-7xl font-bold mb-6">
                <span className="gradient-text">Transform Your Story</span>
                <br />
                <span className="text-gray-700">With AI Wisdom</span>
              </h1>
              
              <p className="text-xl lg:text-2xl text-gray-600 mb-8 leading-relaxed">
                Meet NewMe, your emotionally intelligent AI companion designed to support women's personal growth through 
                culturally-sensitive conversations and narrative identity exploration.
              </p>

              {user && dailyAffirmation && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  className="glass-strong liquid-morph p-6 mb-8 mx-auto max-w-2xl"
                >
                  <h3 className="text-lg font-semibold text-purple-700 mb-2">Your Daily Affirmation</h3>
                  <p className="text-gray-700 italic">"{dailyAffirmation}"</p>
                </motion.div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleGetStarted}
                  className="group relative px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-3xl font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-3"
                >
                  <Mic className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <span>Start Your Journey</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur opacity-30 group-hover:opacity-50 transition-opacity -z-10" />
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="glass liquid-morph px-8 py-4 rounded-3xl font-semibold text-lg text-purple-700 hover:text-purple-800 transition-colors flex items-center space-x-3"
                >
                  <MessageCircle className="w-6 h-6" />
                  <span>Text Chat</span>
                </motion.button>
              </div>

              {/* Quick stats for logged-in users */}
              {user && profile && (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto mb-8"
                  >
                    <div className="glass liquid-morph p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">{profile.minutes_remaining}</div>
                      <div className="text-sm text-gray-600">Minutes Left</div>
                    </div>
                    <div className="glass liquid-morph p-4 text-center">
                      <div className="text-2xl font-bold text-pink-600">{profile.crystals}</div>
                      <div className="text-sm text-gray-600">Crystals</div>
                    </div>
                    <div className="glass liquid-morph p-4 text-center">
                      <div className="text-2xl font-bold text-indigo-600">{profile.level}</div>
                      <div className="text-sm text-gray-600">Level</div>
                    </div>
                    <div className="glass liquid-morph p-4 text-center">
                      <div className="text-2xl font-bold text-cyan-600">{profile.streak_count}</div>
                      <div className="text-sm text-gray-600">Day Streak</div>
                    </div>
                  </motion.div>

                  {/* Quick Actions */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto mb-12"
                  >
                    <button
                      onClick={() => onNavigate?.('narrative')}
                      className="glass liquid-morph p-6 rounded-2xl hover:glass-strong transition-all duration-300 text-left group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Narrative Exploration</h3>
                          <p className="text-sm text-gray-600">Reshape your personal story</p>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => onNavigate?.('assessments')}
                      className="glass liquid-morph p-6 rounded-2xl hover:glass-strong transition-all duration-300 text-left group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Take Assessment</h3>
                          <p className="text-sm text-gray-600">Discover insights about yourself</p>
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => onNavigate?.('community')}
                      className="glass liquid-morph p-6 rounded-2xl hover:glass-strong transition-all duration-300 text-left group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Heart className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-800">Community</h3>
                          <p className="text-sm text-gray-600">Connect with others</p>
                        </div>
                      </div>
                    </button>
                  </motion.div>
                </>
              )}
            </motion.div>
          </section>

          {/* Features Section */}
          <section className="py-16">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold text-gray-800 mb-4">
                Your Journey of <span className="gradient-text">Transformation</span>
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Experience a platform designed specifically for women's growth, combining AI wisdom with cultural sensitivity
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.1, duration: 0.6 }}
                  className="glass liquid-morph p-8 hover:glass-strong transition-all duration-300 group"
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Subscription Tiers */}
          {!user && (
            <section className="py-16">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className="text-center mb-16"
              >
                <h2 className="text-4xl font-bold text-gray-800 mb-4">
                  Choose Your <span className="gradient-text">Growth Path</span>
                </h2>
                <p className="text-xl text-gray-600">
                  Start free and upgrade as your journey deepens
                </p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {subscriptionTiers.map((tier, index) => (
                  <motion.div
                    key={tier.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 + index * 0.1, duration: 0.6 }}
                    className={`glass liquid-morph p-8 text-center relative ${
                      tier.popular ? 'ring-2 ring-purple-400 glass-strong' : ''
                    }`}
                  >
                    {tier.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                        Most Popular
                      </div>
                    )}
                    
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{tier.name}</h3>
                    <div className="text-4xl font-bold gradient-text mb-2">{tier.price}</div>
                    <div className="text-gray-600 mb-4">{tier.minutes} minutes</div>
                    <p className="text-gray-600 mb-6">{tier.description}</p>
                    
                    <ul className="space-y-3 mb-8">
                      {tier.features.map((feature, i) => (
                        <li key={i} className="flex items-center justify-center text-gray-600">
                          <Sparkles className="w-4 h-4 text-purple-500 mr-2" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    
                    <button
                      onClick={handleGetStarted}
                      className={`w-full py-3 rounded-2xl font-semibold transition-all duration-300 ${
                        tier.popular
                          ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg'
                          : 'glass liquid-morph text-purple-700 hover:glass-strong'
                      }`}
                    >
                      {tier.price === 'Free' ? 'Start Free' : 'Choose Plan'}
                    </button>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

          {/* CTA Section */}
          <section className="py-16 text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.2, duration: 0.8 }}
              className="glass-strong liquid-morph p-12 max-w-4xl mx-auto"
            >
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-6">
                Ready to <span className="gradient-text">Rewrite Your Story</span>?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Join thousands of women who have transformed their lives through AI-guided self-discovery
              </p>
              <button
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-12 py-4 rounded-3xl font-bold text-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                Begin Your Transformation
              </button>
            </motion.div>
          </section>
        </div>
      </main>

      {/* Mobile Navigation */}
      <MobileNavigation onStartChat={onStartChat} />

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </div>
  )
}