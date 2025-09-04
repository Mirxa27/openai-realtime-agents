'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  ChevronRight, 
  ChevronLeft, 
  BookOpen, 
  Heart, 
  Lightbulb,
  Star,
  Award,
  Brain,
  Sparkles,
  Check,
  MessageCircle
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase } from '@/app/lib/supabase'
import toast from 'react-hot-toast'

interface NarrativeIdentityExplorationProps {
  onBack: () => void
  onComplete: (insights: any) => void
}

interface ExplorationQuestion {
  id: string
  question: string
  description: string
  prompts: string[]
  category: 'identity' | 'patterns' | 'transformation' | 'future'
}

const explorationQuestions: ExplorationQuestion[] = [
  {
    id: 'self_stories',
    question: 'What stories do you tell yourself about who you are?',
    description: 'Explore the narratives that shape your self-perception',
    prompts: [
      'Think about how you describe yourself to others',
      'What words or phrases do you use most often?',
      'Are these stories empowering or limiting?'
    ],
    category: 'identity'
  },
  {
    id: 'life_characters',
    question: 'Which characters do you play in the story of your life?',
    description: 'Identify the different roles and personas you embody',
    prompts: [
      'Consider your roles: daughter, friend, professional, etc.',
      'Which character feels most authentic to you?',
      'Are there characters you\'d like to develop further?'
    ],
    category: 'identity'
  },
  {
    id: 'past_influence',
    question: 'What past chapters still influence your present?',
    description: 'Understand how your history shapes your current narrative',
    prompts: [
      'Think about pivotal moments or experiences',
      'How do these memories affect your decisions today?',
      'Which chapters would you like to reframe?'
    ],
    category: 'patterns'
  },
  {
    id: 'recurring_patterns',
    question: 'What patterns do you notice repeating in your life story?',
    description: 'Identify cycles and themes that appear across different areas',
    prompts: [
      'Look for similar situations or outcomes',
      'What triggers these patterns?',
      'Which patterns serve you and which don\'t?'
    ],
    category: 'patterns'
  },
  {
    id: 'author_perspective',
    question: 'If you were the author, what would you write for your next chapter?',
    description: 'Envision your ideal future from a creator\'s perspective',
    prompts: [
      'What themes would you want to explore?',
      'What challenges would help your character grow?',
      'What would make this chapter meaningful?'
    ],
    category: 'future'
  },
  {
    id: 'protagonist_vision',
    question: 'Describe the protagonist you want to become',
    description: 'Define your aspirational self with clarity and intention',
    prompts: [
      'What qualities would this version of you possess?',
      'How would she handle challenges differently?',
      'What would her daily life look like?'
    ],
    category: 'transformation'
  },
  {
    id: 'story_themes',
    question: 'What are the central themes of your life story?',
    description: 'Identify the deeper meanings and purposes in your journey',
    prompts: [
      'What lessons keep appearing in your life?',
      'What values guide your most important decisions?',
      'How do these themes connect to your purpose?'
    ],
    category: 'transformation'
  },
  {
    id: 'narrative_power',
    question: 'How can you reclaim authorship of your story?',
    description: 'Explore ways to take conscious control of your narrative',
    prompts: [
      'Where do you feel most empowered in your story?',
      'What external voices have shaped your narrative?',
      'How can you honor your authentic voice more?'
    ],
    category: 'transformation'
  }
]

export default function NarrativeIdentityExploration({ onBack, onComplete }: NarrativeIdentityExplorationProps) {
  const { user, profile, updateProfile } = useAuth()
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [responses, setResponses] = useState<Record<string, string>>({})
  const [insights, setInsights] = useState<string[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showInsights, setShowInsights] = useState(false)

  const currentQuestion = explorationQuestions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / explorationQuestions.length) * 100

  const handleResponse = (questionId: string, response: string) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: response
    }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < explorationQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    } else {
      analyzeResponses()
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const analyzeResponses = async () => {
    setIsAnalyzing(true)
    
    try {
      // Generate insights based on responses
      const generatedInsights = await generateNarrativeInsights(responses)
      setInsights(generatedInsights)
      
      // Award crystals for completion
      const crystalsEarned = 50
      
      if (profile) {
        await updateProfile({
          crystals: profile.crystals + crystalsEarned,
          experience_points: profile.experience_points + 200
        })
      }

      // Save exploration results
      await supabase
        .from('assessment_results')
        .insert({
          user_id: user!.id,
          assessment_id: 'narrative_identity_exploration',
          responses: Object.values(responses),
          score: 100, // Completion score
          insights: generatedInsights,
          crystals_earned: crystalsEarned,
          completed_at: new Date().toISOString()
        } as any)

      setShowInsights(true)
      toast.success(`Narrative exploration completed! Earned ${crystalsEarned} crystals!`)
      
    } catch (error) {
      console.error('Error analyzing responses:', error)
      toast.error('Failed to analyze responses')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const generateNarrativeInsights = async (responses: Record<string, string>): Promise<string[]> => {
    // Simplified insight generation - in production, this would use AI analysis
    const insights = []
    
    // Analyze identity questions
    if (responses.self_stories && responses.life_characters) {
      insights.push("Your self-perception shows both strength and areas for growth")
    }
    
    // Analyze patterns
    if (responses.past_influence && responses.recurring_patterns) {
      insights.push("You demonstrate strong self-awareness about your behavioral patterns")
    }
    
    // Analyze transformation potential
    if (responses.author_perspective && responses.protagonist_vision) {
      insights.push("You have a clear vision for your personal transformation")
    }
    
    // General insights based on completion
    insights.push("Your willingness to explore deeply shows commitment to growth")
    insights.push("Consider focusing on the themes that resonated most strongly")
    insights.push("Your story is still being written - you have the power to shape it")
    
    return insights
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'identity': return 'from-purple-400 to-indigo-400'
      case 'patterns': return 'from-blue-400 to-cyan-400'
      case 'transformation': return 'from-pink-400 to-rose-400'
      case 'future': return 'from-green-400 to-emerald-400'
      default: return 'from-gray-400 to-gray-500'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'identity': return Heart
      case 'patterns': return Brain
      case 'transformation': return Sparkles
      case 'future': return Star
      default: return BookOpen
    }
  }

  if (showInsights) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex flex-col">
        {/* Header */}
        <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
          <div className="flex items-center space-x-3 max-w-4xl mx-auto">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <Check className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h1 className="text-xl font-bold text-gray-800">Exploration Complete</h1>
              <p className="text-sm text-gray-600">Your narrative insights are ready</p>
            </div>
          </div>
        </header>

        {/* Insights */}
        <div className="flex-1 px-4 py-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Celebration */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-bold gradient-text mb-4">
                Transformation Unlocked
              </h2>
              <p className="text-xl text-gray-600">
                You've completed your Narrative Identity Exploration and earned 50 crystals!
              </p>
            </motion.div>

            {/* Insights */}
            <div className="glass liquid-morph p-8 rounded-3xl">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Lightbulb className="w-8 h-8 text-yellow-500 mr-3" />
                Your Personal Insights
              </h3>
              
              <div className="space-y-4">
                {insights.map((insight, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className="flex items-start space-x-4 p-4 bg-white/30 rounded-2xl"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-sm">{index + 1}</span>
                    </div>
                    <p className="text-gray-800 leading-relaxed">{insight}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Next Steps */}
            <div className="glass liquid-morph p-8 rounded-3xl">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Recommended Next Steps</h3>
              
              <div className="grid gap-4 md:grid-cols-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="p-6 bg-gradient-to-br from-purple-600 to-pink-600 text-white rounded-2xl text-left group"
                >
                  <MessageCircle className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="font-semibold text-lg mb-2">Continue with NewMe</h4>
                  <p className="text-white/80 text-sm">
                    Discuss your insights with your AI companion for deeper exploration
                  </p>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="p-6 glass liquid-morph rounded-2xl text-left group hover:bg-white/30 transition-all"
                >
                  <BookOpen className="w-8 h-8 text-blue-500 mb-3 group-hover:scale-110 transition-transform" />
                  <h4 className="font-semibold text-lg mb-2 text-gray-800">Take Assessment</h4>
                  <p className="text-gray-600 text-sm">
                    Dive deeper with personality and growth assessments
                  </p>
                </motion.button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="glass-strong backdrop-blur-xl border-t border-white/20 p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 px-6 py-3 glass liquid-morph rounded-2xl text-gray-700 hover:bg-white/20 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>

            <button
              onClick={() => onComplete({ insights, responses })}
              className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold hover:shadow-lg transition-all duration-300"
            >
              <span>Continue Journey</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex flex-col">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div className="text-center flex-1">
            <h1 className="font-bold text-gray-800">Narrative Identity Exploration</h1>
            <p className="text-xs text-gray-600">
              Question {currentQuestionIndex + 1} of {explorationQuestions.length}
            </p>
          </div>
          
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
        
        {/* Progress bar */}
        <div className="mt-4 max-w-4xl mx-auto">
          <div className="w-full bg-white/20 rounded-full h-2">
            <motion.div
              className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </header>

      {/* Introduction */}
      {currentQuestionIndex === 0 && !responses[currentQuestion.id] && (
        <div className="px-4 py-8">
          <div className="max-w-2xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass liquid-morph p-8 rounded-3xl"
            >
              <BookOpen className="w-16 h-16 text-purple-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Welcome to Narrative Identity Exploration
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                This powerful method helps you understand and reshape your personal story for a more empowered future. 
                You'll explore the narratives that shape your life and discover how to author your next chapter with intention.
              </p>
              <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-2xl">
                <p className="text-purple-800 font-medium text-sm">
                  💡 Take your time with each question. There are no right or wrong answers - only your authentic truth.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      )}

      {/* Question */}
      <div className="flex-1 px-4 py-8 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass liquid-morph p-8 rounded-3xl"
            >
              {/* Category indicator */}
              <div className="flex items-center space-x-2 mb-6">
                {React.createElement(getCategoryIcon(currentQuestion.category), {
                  className: `w-6 h-6 text-white`
                })}
                <div className={`px-4 py-2 bg-gradient-to-r ${getCategoryColor(currentQuestion.category)} rounded-xl flex items-center space-x-2`}>
                  <span className="text-white font-medium text-sm capitalize">
                    {currentQuestion.category}
                  </span>
                </div>
              </div>

              <h2 className="text-2xl font-semibold text-gray-800 mb-4 leading-relaxed">
                {currentQuestion.question}
              </h2>
              
              <p className="text-gray-600 mb-6">
                {currentQuestion.description}
              </p>

              {/* Prompts */}
              <div className="bg-white/30 p-4 rounded-2xl mb-6">
                <h4 className="font-medium text-gray-800 mb-3">Consider these prompts:</h4>
                <ul className="space-y-2">
                  {currentQuestion.prompts.map((prompt, index) => (
                    <li key={index} className="flex items-start space-x-2 text-sm text-gray-600">
                      <span className="text-purple-500 font-bold">•</span>
                      <span>{prompt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Response textarea */}
              <textarea
                value={responses[currentQuestion.id] || ''}
                onChange={(e) => handleResponse(currentQuestion.id, e.target.value)}
                placeholder="Take your time to reflect and share your thoughts..."
                rows={6}
                className="w-full p-4 glass liquid-morph border-0 rounded-2xl placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all resize-none"
              />

              <div className="mt-4 text-right">
                <span className="text-sm text-gray-500">
                  {responses[currentQuestion.id]?.length || 0} characters
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="glass-strong backdrop-blur-xl border-t border-white/20 p-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="flex items-center space-x-2 px-6 py-3 glass liquid-morph rounded-2xl text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>~2-3 minutes per question</span>
          </div>

          <button
            onClick={handleNext}
            disabled={!responses[currentQuestion.id]?.trim() || isAnalyzing}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300"
          >
            <span>
              {currentQuestionIndex === explorationQuestions.length - 1 
                ? (isAnalyzing ? 'Analyzing...' : 'Complete Exploration') 
                : 'Next Question'
              }
            </span>
            {currentQuestionIndex === explorationQuestions.length - 1 ? (
              isAnalyzing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}