'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronRight, 
  ChevronLeft, 
  Globe, 
  Heart, 
  Users, 
  Briefcase, 
  Home,
  Brain,
  Check,
  Sparkles,
  Star,
  Target
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import toast from 'react-hot-toast'

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void
  onSkip: () => void
}

interface OnboardingData {
  languagePreference: string
  culturalPreference: string
  personalityType: string
  focusAreas: string[]
}

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'es', name: 'Español', flag: '🇪🇸' }
]

const cultures = [
  { id: 'western', name: 'Western', description: 'Individual-focused growth approach' },
  { id: 'middle_eastern', name: 'Middle Eastern', description: 'Family and community-centered values' },
  { id: 'global', name: 'Global Blend', description: 'Multicultural perspective' }
]

const personalityQuestions = [
  {
    id: 'energy_source',
    question: 'Where do you get your energy?',
    options: [
      { value: 'social', label: 'Being around people and social activities' },
      { value: 'solitude', label: 'Quiet time alone for reflection' },
      { value: 'balanced', label: 'A healthy mix of both' }
    ]
  },
  {
    id: 'decision_making',
    question: 'How do you prefer to make decisions?',
    options: [
      { value: 'analytical', label: 'Careful analysis of facts and data' },
      { value: 'intuitive', label: 'Following my gut feelings and intuition' },
      { value: 'collaborative', label: 'Discussing with trusted friends or family' }
    ]
  },
  {
    id: 'growth_style',
    question: 'What motivates your personal growth?',
    options: [
      { value: 'achievement', label: 'Reaching goals and achieving milestones' },
      { value: 'connection', label: 'Deepening relationships and understanding' },
      { value: 'exploration', label: 'Discovering new aspects of myself' }
    ]
  }
]

const focusAreas = [
  {
    id: 'relationships',
    name: 'Relationships & Connection',
    description: 'Building deeper, more meaningful relationships',
    icon: Heart,
    color: 'from-pink-400 to-rose-400'
  },
  {
    id: 'wellness',
    name: 'Health & Wellness',
    description: 'Physical, mental, and emotional well-being',
    icon: Sparkles,
    color: 'from-green-400 to-emerald-400'
  },
  {
    id: 'self_esteem',
    name: 'Self-Esteem & Identity',
    description: 'Understanding and loving who you are',
    icon: Star,
    color: 'from-purple-400 to-indigo-400'
  },
  {
    id: 'family',
    name: 'Family Dynamics',
    description: 'Navigating family relationships and expectations',
    icon: Home,
    color: 'from-orange-400 to-red-400'
  },
  {
    id: 'career',
    name: 'Career & Self-Development',
    description: 'Professional growth and life purpose',
    icon: Briefcase,
    color: 'from-blue-400 to-cyan-400'
  },
  {
    id: 'community',
    name: 'Community & Belonging',
    description: 'Finding your place in the world',
    icon: Users,
    color: 'from-indigo-400 to-purple-400'
  }
]

export default function OnboardingFlow({ onComplete, onSkip }: OnboardingFlowProps) {
  const { updateProfile } = useAuth()
  const [currentStep, setCurrentStep] = useState(0)
  const [onboardingData, setOnboardingData] = useState<Partial<OnboardingData>>({
    languagePreference: 'en',
    culturalPreference: 'global',
    personalityType: '',
    focusAreas: []
  })
  const [personalityResponses, setPersonalityResponses] = useState<Record<string, string>>({})

  const totalSteps = 4 // Language, Culture, Personality, Focus Areas

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1)
    } else {
      completeOnboarding()
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const completeOnboarding = async () => {
    try {
      // Generate personality type from responses
      const personalityType = generatePersonalityType(personalityResponses)
      
      const finalData: OnboardingData = {
        languagePreference: onboardingData.languagePreference!,
        culturalPreference: onboardingData.culturalPreference!,
        personalityType,
        focusAreas: onboardingData.focusAreas!
      }

      // Update user profile
      await updateProfile({
        personality_type: personalityType,
        focus_areas: finalData.focusAreas,
        cultural_preference: finalData.culturalPreference,
        language_preference: finalData.languagePreference,
        crystals: 50, // Welcome bonus
        experience_points: 100
      })

      toast.success('Welcome to your transformation journey! 🎉')
      onComplete(finalData)
    } catch (error) {
      console.error('Error completing onboarding:', error)
      toast.error('Failed to save onboarding data')
    }
  }

  const generatePersonalityType = (responses: Record<string, string>): string => {
    // Simple personality type generation based on responses
    const traits = []
    
    if (responses.energy_source === 'social') traits.push('Extroverted')
    else if (responses.energy_source === 'solitude') traits.push('Introverted')
    else traits.push('Ambivert')
    
    if (responses.decision_making === 'analytical') traits.push('Analytical')
    else if (responses.decision_making === 'intuitive') traits.push('Intuitive')
    else traits.push('Collaborative')
    
    if (responses.growth_style === 'achievement') traits.push('Goal-Oriented')
    else if (responses.growth_style === 'connection') traits.push('Relationship-Focused')
    else traits.push('Explorer')
    
    return traits.join(' ')
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0: return onboardingData.languagePreference
      case 1: return onboardingData.culturalPreference
      case 2: return Object.keys(personalityResponses).length === personalityQuestions.length
      case 3: return onboardingData.focusAreas && onboardingData.focusAreas.length >= 2
      default: return false
    }
  }

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Globe className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Choose Your Language</h2>
              <p className="text-gray-600">Select your preferred language for conversations with NewMe</p>
            </div>

            <div className="grid gap-4">
              {languages.map(language => (
                <motion.button
                  key={language.code}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setOnboardingData(prev => ({ ...prev, languagePreference: language.code }))}
                  className={`p-4 rounded-2xl text-left transition-all duration-300 ${
                    onboardingData.languagePreference === language.code
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                      : 'glass liquid-morph text-gray-700 hover:bg-white/30'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <span className="text-3xl">{language.flag}</span>
                    <div>
                      <h3 className="font-semibold">{language.name}</h3>
                    </div>
                    {onboardingData.languagePreference === language.code && (
                      <Check className="w-6 h-6 ml-auto" />
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )

      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Heart className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Cultural Context</h2>
              <p className="text-gray-600">Help us understand your cultural background for more personalized guidance</p>
            </div>

            <div className="space-y-4">
              {cultures.map(culture => (
                <motion.button
                  key={culture.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setOnboardingData(prev => ({ ...prev, culturalPreference: culture.id }))}
                  className={`w-full p-6 rounded-2xl text-left transition-all duration-300 ${
                    onboardingData.culturalPreference === culture.id
                      ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                      : 'glass liquid-morph text-gray-700 hover:bg-white/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{culture.name}</h3>
                      <p className={`text-sm ${
                        onboardingData.culturalPreference === culture.id ? 'text-white/80' : 'text-gray-600'
                      }`}>
                        {culture.description}
                      </p>
                    </div>
                    {onboardingData.culturalPreference === culture.id && (
                      <Check className="w-6 h-6" />
                    )}
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <Brain className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Discover Your Style</h2>
              <p className="text-gray-600">A few questions to help NewMe understand how you think and grow</p>
            </div>

            <div className="space-y-8">
              {personalityQuestions.map((q, index) => (
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass liquid-morph p-6 rounded-3xl"
                >
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">{q.question}</h3>
                  
                  <div className="space-y-3">
                    {q.options.map(option => (
                      <button
                        key={option.value}
                        onClick={() => setPersonalityResponses(prev => ({ ...prev, [q.id]: option.value }))}
                        className={`w-full p-4 rounded-2xl text-left transition-all duration-300 ${
                          personalityResponses[q.id] === option.value
                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                            : 'bg-white/30 text-gray-700 hover:bg-white/40'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            personalityResponses[q.id] === option.value
                              ? 'border-white bg-white'
                              : 'border-gray-400'
                          }`}>
                            {personalityResponses[q.id] === option.value && (
                              <Check className="w-2.5 h-2.5 text-purple-600" />
                            )}
                          </div>
                          <span className="text-sm">{option.label}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Choose Your Focus</h2>
              <p className="text-gray-600">Select 2-4 areas you'd like to focus on in your growth journey</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {focusAreas.map((area, index) => {
                const isSelected = onboardingData.focusAreas?.includes(area.id) || false
                
                return (
                  <motion.button
                    key={area.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      const currentAreas = onboardingData.focusAreas || []
                      const newAreas = isSelected
                        ? currentAreas.filter(id => id !== area.id)
                        : [...currentAreas, area.id]
                      
                      if (newAreas.length <= 4) {
                        setOnboardingData(prev => ({ ...prev, focusAreas: newAreas }))
                      }
                    }}
                    className={`p-6 rounded-3xl text-left transition-all duration-300 ${
                      isSelected
                        ? 'bg-gradient-to-br from-purple-600 to-pink-600 text-white shadow-xl'
                        : 'glass liquid-morph text-gray-700 hover:bg-white/30'
                    }`}
                  >
                    <div className="flex items-start space-x-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        isSelected 
                          ? 'bg-white/20' 
                          : `bg-gradient-to-br ${area.color}`
                      }`}>
                        <area.icon className={`w-6 h-6 ${isSelected ? 'text-white' : 'text-white'}`} />
                      </div>
                      
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{area.name}</h3>
                        <p className={`text-sm ${isSelected ? 'text-white/80' : 'text-gray-600'}`}>
                          {area.description}
                        </p>
                      </div>
                      
                      {isSelected && (
                        <Check className="w-6 h-6 text-white" />
                      )}
                    </div>
                  </motion.button>
                )
              })}
            </div>

            <div className="text-center">
              <p className="text-sm text-gray-600">
                Selected: {onboardingData.focusAreas?.length || 0}/4 areas
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  const stepTitles = [
    'Language',
    'Culture',
    'Personality',
    'Focus Areas'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex flex-col">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold gradient-text mb-2">Welcome to Newomen</h1>
            <p className="text-gray-600">Let's personalize your transformation journey</p>
          </div>

          {/* Progress indicators */}
          <div className="flex items-center justify-center space-x-4">
            {stepTitles.map((title, index) => (
              <div key={index} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  index <= currentStep
                    ? 'bg-gradient-to-br from-purple-600 to-pink-600 border-transparent text-white'
                    : 'border-gray-300 text-gray-400'
                }`}>
                  {index < currentStep ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <span className="text-sm font-semibold">{index + 1}</span>
                  )}
                </div>
                {index < stepTitles.length - 1 && (
                  <div className={`w-8 h-0.5 mx-2 transition-colors duration-300 ${
                    index < currentStep ? 'bg-purple-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>

          <div className="text-center mt-4">
            <span className="text-sm font-medium text-purple-600">
              {stepTitles[currentStep]}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 px-4 py-8 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="glass-strong backdrop-blur-xl border-t border-white/20 p-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {currentStep > 0 && (
              <button
                onClick={handlePrevious}
                className="flex items-center space-x-2 px-6 py-3 glass liquid-morph rounded-2xl text-gray-700 hover:bg-white/20 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Previous</span>
              </button>
            )}
            
            <button
              onClick={onSkip}
              className="text-gray-500 hover:text-gray-700 text-sm transition-colors"
            >
              Skip for now
            </button>
          </div>

          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300"
          >
            <span>
              {currentStep === totalSteps - 1 ? 'Complete' : 'Next'}
            </span>
            {currentStep === totalSteps - 1 ? (
              <Check className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}