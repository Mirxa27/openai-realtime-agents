'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '@/app/contexts/AuthContext'
import LandingPage from './components/LandingPage'
import NewomenChat from './components/NewomenChat'
import AssessmentEngine from './components/AssessmentEngine'
import UserProfile from './components/UserProfile'
import WellnessResources from './components/WellnessResources'
import CommunityHub from './components/CommunityHub'
import AdminPanel from './components/AdminPanel'
import OnboardingFlow from './components/OnboardingFlow'
import NarrativeIdentityExploration from './components/NarrativeIdentityExploration'
import SubscriptionManager from './components/SubscriptionManager'

type AppView = 'landing' | 'chat' | 'assessments' | 'profile' | 'resources' | 'community' | 'admin' | 'onboarding' | 'narrative' | 'subscription'

export default function NewomenApp() {
  const { user, profile, loading } = useAuth()
  const [currentView, setCurrentView] = useState<AppView>('landing')
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    // Check if user needs onboarding
    if (user && profile && !profile.personality_type) {
      setShowOnboarding(true)
      setCurrentView('onboarding')
    }
  }, [user, profile])

  useEffect(() => {
    // Check for admin access
    const searchParams = new URLSearchParams(window.location.search)
    if (searchParams.get('admin') === 'true' && user?.email === 'admin@newomen.com') {
      setCurrentView('admin')
    }
  }, [user])

  const handleStartChat = () => {
    if (!user) {
      setCurrentView('landing')
      return
    }
    
    if (profile && profile.minutes_remaining <= 0) {
      // Show upgrade prompt
      return
    }
    
    setCurrentView('chat')
  }

  const handleCompleteOnboarding = (onboardingData: any) => {
    setShowOnboarding(false)
    setCurrentView('landing')
    
    // Update user profile with onboarding data
    if (profile) {
      const updates = {
        personality_type: onboardingData.personalityType,
        focus_areas: onboardingData.focusAreas,
        cultural_preference: onboardingData.culturalPreference,
        language_preference: onboardingData.languagePreference || 'en'
      }
      
      // This will be handled by the onboarding component
    }
  }

  const handleTabChange = (tab: string) => {
    switch (tab) {
      case 'home':
        setCurrentView('landing')
        break
      case 'chat':
        handleStartChat()
        break
      case 'assessments':
        setCurrentView('assessments')
        break
      case 'profile':
        setCurrentView('profile')
        break
      case 'resources':
        setCurrentView('resources')
        break
      case 'community':
        setCurrentView('community')
        break
      case 'narrative':
        setCurrentView('narrative')
        break
      case 'subscription':
        setCurrentView('subscription')
        break
      default:
        setCurrentView('landing')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="glass liquid-morph p-8 rounded-3xl text-center">
          <div className="w-12 h-12 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Welcome to Newomen</h2>
          <p className="text-gray-600">Preparing your transformation journey...</p>
        </div>
      </div>
    )
  }

  // Show onboarding for new users
  if (showOnboarding && currentView === 'onboarding') {
    return (
      <OnboardingFlow
        onComplete={handleCompleteOnboarding}
        onSkip={() => {
          setShowOnboarding(false)
          setCurrentView('landing')
        }}
      />
    )
  }

  // Render current view
  switch (currentView) {
    case 'chat':
      return (
        <NewomenChat
          onBack={() => setCurrentView('landing')}
        />
      )

    case 'assessments':
      return (
        <AssessmentEngine
          onComplete={(results) => {
            // Handle assessment completion
            setCurrentView('profile') // Show results in profile
          }}
          onBack={() => setCurrentView('landing')}
        />
      )

    case 'profile':
      return (
        <UserProfile
          onBack={() => setCurrentView('landing')}
          onStartAssessment={() => setCurrentView('assessments')}
        />
      )

    case 'resources':
      return (
        <WellnessResources
          onBack={() => setCurrentView('landing')}
        />
      )

    case 'community':
      return (
        <CommunityHub
          onBack={() => setCurrentView('landing')}
        />
      )

    case 'admin':
      return (
        <AdminPanel
          onBack={() => setCurrentView('landing')}
        />
      )

    case 'narrative':
      return (
        <NarrativeIdentityExploration
          onBack={() => setCurrentView('landing')}
          onComplete={(results) => {
            console.log('Narrative exploration completed:', results)
            setCurrentView('profile')
          }}
        />
      )

    case 'subscription':
      return (
        <SubscriptionManager
          onBack={() => setCurrentView('landing')}
        />
      )

    default:
      return (
        <LandingPage
          onStartChat={handleStartChat}
          onNavigate={(view) => setCurrentView(view as AppView)}
        />
      )
  }
}