'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Heart, 
  Users, 
  ArrowRight, 
  Copy, 
  Check, 
  Sparkles,
  MessageCircle,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase } from '@/app/lib/supabase'
import { generateCompatibilityQuestions, calculateCompatibilityScore } from '@/app/lib/utils'
import toast from 'react-hot-toast'

interface CompatibilityChallengeProps {
  sessionLink?: string
  onComplete?: (results: any) => void
}

interface CompatibilityQuestion {
  id: number
  text: string
  type: 'open_text' | 'multiple_choice' | 'ranking' | 'multiple_select'
  options?: string[]
}

export default function CompatibilityChallenge({ sessionLink, onComplete }: CompatibilityChallengeProps) {
  const { user } = useAuth()
  const [session, setSession] = useState<any>(null)
  const [questions, setQuestions] = useState<CompatibilityQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [responses, setResponses] = useState<Record<string, any>>({})
  const [partnerResponses, setPartnerResponses] = useState<Record<string, any>>({})
  const [showResults, setShowResults] = useState(false)
  const [compatibilityResults, setCompatibilityResults] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isWaitingForPartner, setIsWaitingForPartner] = useState(false)
  const [userRole, setUserRole] = useState<'user1' | 'user2' | null>(null)

  useEffect(() => {
    if (sessionLink) {
      loadCompatibilitySession()
    } else {
      // Create new session
      createNewSession()
    }
  }, [sessionLink])

  const loadCompatibilitySession = async () => {
    try {
      const { data, error } = await supabase
        .from('compatibility_sessions')
        .select('*')
        .eq('session_link', sessionLink!)
        .single()

      if (error) throw error

      setSession(data)
      setQuestions(data.questions)

      // Determine user role
      if (data.user1_id === user?.id) {
        setUserRole('user1')
        if (data.user1_responses) {
          setResponses(data.user1_responses)
        }
        if (data.user2_responses) {
          setPartnerResponses(data.user2_responses)
        }
      } else if (data.user2_id === user?.id) {
        setUserRole('user2')
        if (data.user2_responses) {
          setResponses(data.user2_responses)
        }
        if (data.user1_responses) {
          setPartnerResponses(data.user1_responses)
        }
      } else if (!data.user2_id && user) {
        // Join as user2
        setUserRole('user2')
        await supabase
          .from('compatibility_sessions')
          .update({ user2_id: user.id, status: 'in_progress' } as any)
          .eq('id', data.id)
      }

      // Check if both users have completed
      if (data.user1_responses && data.user2_responses && data.compatibility_analysis) {
        setCompatibilityResults(data.compatibility_analysis)
        setShowResults(true)
      } else if (data.user1_responses && data.user2_responses) {
        // Both completed but no analysis yet - generate it
        await generateCompatibilityAnalysis(data)
      }

    } catch (error) {
      console.error('Error loading compatibility session:', error)
      toast.error('Failed to load compatibility session')
    } finally {
      setLoading(false)
    }
  }

  const createNewSession = async () => {
    try {
      const sessionLinkId = `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const questionsData = generateCompatibilityQuestions()

      const { data, error } = await supabase
        .from('compatibility_sessions')
        .insert({
          session_link: sessionLinkId,
          user1_id: user?.id,
          questions: questionsData,
          status: 'waiting',
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        } as any)
        .select()
        .single()

      if (error) throw error

      setSession(data)
      setQuestions(questionsData)
      setUserRole('user1')
      
    } catch (error) {
      console.error('Error creating compatibility session:', error)
      toast.error('Failed to create compatibility session')
    } finally {
      setLoading(false)
    }
  }

  const handleResponse = (questionId: string, response: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: response
    }))
  }

  const handleNext = async () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    } else {
      await submitResponses()
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const submitResponses = async () => {
    if (!session || !userRole) return

    try {
      const updateData = userRole === 'user1' 
        ? { user1_responses: responses }
        : { user2_responses: responses }

      const { error } = await supabase
        .from('compatibility_sessions')
        .update(updateData as any)
        .eq('id', session.id)

      if (error) throw error

      // Check if partner has also completed
      const { data: updatedSession } = await supabase
        .from('compatibility_sessions')
        .select('*')
        .eq('id', session.id)
        .single()

      if (updatedSession?.user1_responses && updatedSession?.user2_responses) {
        // Both completed - generate analysis
        await generateCompatibilityAnalysis(updatedSession)
      } else {
        setIsWaitingForPartner(true)
        toast.success('Responses submitted! Waiting for your partner...')
      }

    } catch (error) {
      console.error('Error submitting responses:', error)
      toast.error('Failed to submit responses')
    }
  }

  const generateCompatibilityAnalysis = async (sessionData: any) => {
    try {
      const score = calculateCompatibilityScore(
        sessionData.user1_responses,
        sessionData.user2_responses
      )

      const analysis = {
        score,
        strengths: generateStrengths(sessionData.user1_responses, sessionData.user2_responses),
        differences: generateDifferences(sessionData.user1_responses, sessionData.user2_responses),
        recommendations: generateRecommendations(score)
      }

      // Save analysis
      await supabase
        .from('compatibility_sessions')
        .update({ 
          compatibility_analysis: analysis,
          status: 'completed'
        } as any)
        .eq('id', sessionData.id)

      setCompatibilityResults(analysis)
      setShowResults(true)
      
    } catch (error) {
      console.error('Error generating compatibility analysis:', error)
      toast.error('Failed to generate compatibility analysis')
    }
  }

  const generateStrengths = (responses1: any[], responses2: any[]): string[] => {
    // Simplified strength analysis
    return [
      "Both value deep emotional connection",
      "Shared appreciation for personal growth",
      "Compatible communication styles"
    ]
  }

  const generateDifferences = (responses1: any[], responses2: any[]): string[] => {
    // Simplified difference analysis
    return [
      "Different approaches to handling stress",
      "Varied preferences for social activities",
      "Unique perspectives on life priorities"
    ]
  }

  const generateRecommendations = (score: number): string[] => {
    if (score >= 80) {
      return [
        "Explore shared goals and dreams together",
        "Practice expressing appreciation regularly",
        "Consider couples' growth activities"
      ]
    } else if (score >= 60) {
      return [
        "Focus on understanding your differences",
        "Practice active listening with each other",
        "Find common ground in your values"
      ]
    } else {
      return [
        "Celebrate what makes you unique individuals",
        "Explore how differences can complement each other",
        "Consider professional relationship guidance"
      ]
    }
  }

  const copySessionLink = () => {
    const url = `${window.location.origin}/compatibility/${session.session_link}`
    navigator.clipboard.writeText(url)
    toast.success('Link copied! Share it with your partner.')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="glass liquid-morph p-8 rounded-3xl text-center">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading compatibility challenge...</p>
        </div>
      </div>
    )
  }

  if (showResults && compatibilityResults) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Results Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold gradient-text mb-4">
              Compatibility Results
            </h1>
            <div className="text-6xl font-bold text-purple-600 mb-2">
              {compatibilityResults.score}%
            </div>
            <p className="text-xl text-gray-600">Compatibility Score</p>
          </motion.div>

          {/* Detailed Results */}
          <div className="grid gap-8 md:grid-cols-2">
            {/* Strengths */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass liquid-morph p-6 rounded-3xl"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Sparkles className="w-6 h-6 text-yellow-500 mr-2" />
                Your Strengths
              </h3>
              <ul className="space-y-3">
                {compatibilityResults.strengths.map((strength: string, index: number) => (
                  <li key={index} className="flex items-start space-x-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Growth Areas */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="glass liquid-morph p-6 rounded-3xl"
            >
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <MessageCircle className="w-6 h-6 text-blue-500 mr-2" />
                Areas to Explore
              </h3>
              <ul className="space-y-3">
                {compatibilityResults.differences.map((difference: string, index: number) => (
                  <li key={index} className="flex items-start space-x-3">
                    <ArrowRight className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{difference}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 glass liquid-morph p-8 rounded-3xl"
          >
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Recommendations for Growth
            </h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {compatibilityResults.recommendations.map((recommendation: string, index: number) => (
                <div
                  key={index}
                  className="p-4 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-3">
                    <span className="text-white font-bold text-sm">{index + 1}</span>
                  </div>
                  <p className="text-gray-800 text-sm leading-relaxed">{recommendation}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Share Results */}
          <div className="mt-8 text-center">
            <button
              onClick={() => {
                // Share functionality
                if (navigator.share) {
                  navigator.share({
                    title: 'Our Compatibility Results',
                    text: `We scored ${compatibilityResults.score}% compatibility on Newomen!`,
                    url: window.location.href
                  })
                } else {
                  navigator.clipboard.writeText(window.location.href)
                  toast.success('Results link copied!')
                }
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-3xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center space-x-3 mx-auto"
            >
              <Heart className="w-6 h-6" />
              <span>Share Your Results</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (isWaitingForPartner) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="glass liquid-morph p-8 rounded-3xl text-center max-w-md">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Waiting for Your Partner</h2>
          <p className="text-gray-600 mb-6">
            You've completed the challenge! Your responses are saved and waiting for your partner to finish.
          </p>
          <div className="glass liquid-morph p-4 rounded-2xl">
            <p className="text-sm text-gray-600 mb-2">Share this link:</p>
            <div className="flex items-center space-x-2">
              <code className="flex-1 text-xs bg-white/30 p-2 rounded-lg text-gray-700 break-all">
                {window.location.href}
              </code>
              <button
                onClick={copySessionLink}
                className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex flex-col">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold gradient-text mb-2">Compatibility Challenge</h1>
            <p className="text-gray-600">Discover your connection through AI-guided questions</p>
          </div>

          {currentQuestion && (
            <>
              <div className="text-center mb-4">
                <span className="text-sm font-medium text-purple-600">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-white/20 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-pink-600 to-purple-600 h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </>
          )}
        </div>
      </header>

      {/* Question */}
      {currentQuestion && (
        <div className="flex-1 px-4 py-8 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass liquid-morph p-8 rounded-3xl"
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-6 leading-relaxed">
                {currentQuestion.text}
              </h2>

              <QuestionInput
                question={currentQuestion}
                value={responses[currentQuestion.id.toString()]}
                onChange={(value) => handleResponse(currentQuestion.id.toString(), value)}
              />
            </motion.div>
          </div>
        </div>
      )}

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

          <div className="text-center">
            <p className="text-xs text-gray-600">
              Your responses remain private until both complete
            </p>
          </div>

          <button
            onClick={handleNext}
            disabled={!responses[currentQuestion?.id.toString()]}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-600 to-purple-600 text-white rounded-2xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300"
          >
            <span>
              {currentQuestionIndex === questions.length - 1 ? 'Submit & Reveal' : 'Next'}
            </span>
            {currentQuestionIndex === questions.length - 1 ? (
              <Eye className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// Question Input Component
function QuestionInput({ 
  question, 
  value, 
  onChange 
}: { 
  question: CompatibilityQuestion
  value: any
  onChange: (value: any) => void 
}) {
  switch (question.type) {
    case 'multiple_choice':
      return (
        <div className="space-y-3">
          {question.options?.map((option, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(option)}
              className={`w-full p-4 rounded-2xl text-left transition-all duration-300 ${
                value === option
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg'
                  : 'glass liquid-morph text-gray-700 hover:bg-white/30'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  value === option
                    ? 'border-white bg-white'
                    : 'border-gray-400'
                }`}>
                  {value === option && (
                    <Check className="w-3 h-3 text-purple-600" />
                  )}
                </div>
                <span>{option}</span>
              </div>
            </motion.button>
          ))}
        </div>
      )

    case 'multiple_select':
      return (
        <div className="space-y-3">
          {question.options?.map((option, index) => {
            const isSelected = Array.isArray(value) && value.includes(option)
            
            return (
              <motion.button
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const currentValues = Array.isArray(value) ? value : []
                  const newValues = isSelected
                    ? currentValues.filter(v => v !== option)
                    : [...currentValues, option]
                  onChange(newValues)
                }}
                className={`w-full p-4 rounded-2xl text-left transition-all duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg'
                    : 'glass liquid-morph text-gray-700 hover:bg-white/30'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                    isSelected
                      ? 'border-white bg-white'
                      : 'border-gray-400'
                  }`}>
                    {isSelected && (
                      <Check className="w-3 h-3 text-purple-600" />
                    )}
                  </div>
                  <span>{option}</span>
                </div>
              </motion.button>
            )
          })}
          <p className="text-sm text-gray-500 mt-2">Select all that apply</p>
        </div>
      )

    case 'open_text':
      return (
        <textarea
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Share your thoughts..."
          rows={4}
          className="w-full p-4 glass liquid-morph border-0 rounded-2xl placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all resize-none"
        />
      )

    case 'ranking':
      return (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 mb-4">
            Rank these options from most important (1) to least important
          </p>
          {question.options?.map((option, index) => (
            <div
              key={index}
              className="glass liquid-morph p-4 rounded-2xl flex items-center space-x-3"
            >
              <select
                value={value?.[option] || ''}
                onChange={(e) => {
                  const newValue = { ...value }
                  newValue[option] = e.target.value
                  onChange(newValue)
                }}
                className="w-16 p-2 glass liquid-morph border-0 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
              >
                <option value="">-</option>
                {Array.from({ length: question.options!.length }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{i + 1}</option>
                ))}
              </select>
              <span className="text-gray-700 flex-1">{option}</span>
            </div>
          ))}
        </div>
      )

    default:
      return <div>Unsupported question type</div>
  }
}