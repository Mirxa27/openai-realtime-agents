'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  Star, 
  Brain, 
  Heart, 
  Users, 
  Target,
  Award,
  Clock
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase } from '@/app/lib/supabase'
import toast from 'react-hot-toast'

interface Assessment {
  id: string
  title: string
  description: string
  category: string
  is_premium: boolean
  questions: Question[]
  estimated_duration: number
}

interface Question {
  id: string
  text: string
  type: 'multiple_choice' | 'scale' | 'open_text' | 'ranking'
  options?: string[]
  scale_min?: number
  scale_max?: number
  scale_labels?: string[]
}

interface AssessmentEngineProps {
  onComplete: (results: any) => void
  onBack: () => void
}

export default function AssessmentEngine({ onComplete, onBack }: AssessmentEngineProps) {
  const { user, profile, updateProfile } = useAuth()
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [selectedAssessment, setSelectedAssessment] = useState<Assessment | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [responses, setResponses] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(true)
  const [isCompleting, setIsCompleting] = useState(false)

  useEffect(() => {
    loadAssessments()
  }, [user])

  const loadAssessments = async () => {
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      // Filter assessments based on user subscription
      const filteredAssessments = data.filter((assessment: any) => {
        if (!assessment.is_premium) return true
        return user && profile?.subscription_tier !== 'discovery'
      })
      
      setAssessments(filteredAssessments)
    } catch (error) {
      console.error('Error loading assessments:', error)
      toast.error('Failed to load assessments')
    } finally {
      setLoading(false)
    }
  }

  const handleStartAssessment = (assessment: Assessment) => {
    setSelectedAssessment(assessment)
    setCurrentQuestionIndex(0)
    setResponses({})
  }

  const handleResponse = (questionId: string, response: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: response
    }))
  }

  const handleNextQuestion = () => {
    if (selectedAssessment && currentQuestionIndex < selectedAssessment.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    } else {
      completeAssessment()
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const completeAssessment = async () => {
    if (!selectedAssessment || !user) return

    setIsCompleting(true)
    try {
      // Calculate score (simplified algorithm)
      const score = calculateAssessmentScore(selectedAssessment, responses)
      const insights = generateInsights(selectedAssessment, responses, score)
      const crystalsEarned = Math.floor(score / 10) + 10 // Base crystals + bonus

      // Save assessment result
      const { error } = await supabase
        .from('assessment_results')
        .insert({
          user_id: user.id,
          assessment_id: selectedAssessment.id,
          responses: Object.values(responses),
          score,
          insights,
          crystals_earned: crystalsEarned,
          completed_at: new Date().toISOString()
        } as any)

      if (error) throw error

      // Update user crystals and experience
      if (profile) {
        await updateProfile({
          crystals: profile.crystals + crystalsEarned,
          experience_points: profile.experience_points + crystalsEarned * 5
        })
      }

      // Show completion
      onComplete({
        assessment: selectedAssessment,
        score,
        insights,
        crystalsEarned
      })

      toast.success(`Assessment completed! Earned ${crystalsEarned} crystals!`)
      
    } catch (error) {
      console.error('Error completing assessment:', error)
      toast.error('Failed to save assessment results')
    } finally {
      setIsCompleting(false)
    }
  }

  const calculateAssessmentScore = (assessment: Assessment, responses: Record<string, any>): number => {
    // Simplified scoring algorithm
    let totalScore = 0
    let maxPossibleScore = 0

    assessment.questions.forEach(question => {
      const response = responses[question.id]
      if (!response) return

      switch (question.type) {
        case 'scale':
          const scaleValue = response
          const maxScale = question.scale_max || 10
          totalScore += (scaleValue / maxScale) * 100
          maxPossibleScore += 100
          break
        case 'multiple_choice':
          // Assign points based on positive/growth-oriented responses
          totalScore += 75 // Simplified
          maxPossibleScore += 100
          break
        case 'ranking':
          totalScore += 80 // Simplified
          maxPossibleScore += 100
          break
        case 'open_text':
          // Analyze text length and positivity (simplified)
          const textLength = response.length
          totalScore += Math.min(100, textLength / 2)
          maxPossibleScore += 100
          break
      }
    })

    return maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 100) : 0
  }

  const generateInsights = (assessment: Assessment, responses: Record<string, any>, score: number): string[] => {
    const insights = []
    
    if (score >= 80) {
      insights.push("You show strong self-awareness and emotional intelligence")
      insights.push("Your responses indicate healthy coping mechanisms")
    } else if (score >= 60) {
      insights.push("You have good foundations with room for growth")
      insights.push("Consider focusing on areas that feel challenging")
    } else {
      insights.push("This is a perfect starting point for your growth journey")
      insights.push("Every step forward is progress worth celebrating")
    }

    // Add category-specific insights
    switch (assessment.category.toLowerCase()) {
      case 'relationships':
        insights.push("Your relationship patterns show both strengths and opportunities")
        break
      case 'self-esteem':
        insights.push("Self-compassion appears to be a key area for development")
        break
      case 'wellness':
        insights.push("Mind-body connection could enhance your overall well-being")
        break
    }

    return insights
  }

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'relationships': return Users
      case 'self-esteem': return Heart
      case 'wellness': return Target
      case 'personality': return Brain
      default: return Star
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'relationships': return 'from-pink-400 to-rose-400'
      case 'self-esteem': return 'from-purple-400 to-indigo-400'
      case 'wellness': return 'from-green-400 to-emerald-400'
      case 'personality': return 'from-blue-400 to-cyan-400'
      default: return 'from-gray-400 to-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="glass liquid-morph p-8 rounded-3xl text-center">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading assessments...</p>
        </div>
      </div>
    )
  }

  if (selectedAssessment) {
    const currentQuestion = selectedAssessment.questions[currentQuestionIndex]
    const progress = ((currentQuestionIndex + 1) / selectedAssessment.questions.length) * 100

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex flex-col">
        {/* Header */}
        <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <button
              onClick={() => setSelectedAssessment(null)}
              className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-700" />
            </button>
            
            <div className="text-center flex-1">
              <h1 className="font-bold text-gray-800">{selectedAssessment.title}</h1>
              <p className="text-xs text-gray-600">
                Question {currentQuestionIndex + 1} of {selectedAssessment.questions.length}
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

        {/* Question */}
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
                value={responses[currentQuestion.id]}
                onChange={(value) => handleResponse(currentQuestion.id, value)}
              />
            </motion.div>
          </div>
        </div>

        {/* Navigation */}
        <div className="glass-strong backdrop-blur-xl border-t border-white/20 p-4">
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <button
              onClick={handlePreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="flex items-center space-x-2 px-6 py-3 glass liquid-morph rounded-2xl text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Previous</span>
            </button>

            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>~{selectedAssessment.estimated_duration} min</span>
            </div>

            <button
              onClick={handleNextQuestion}
              disabled={!responses[currentQuestion.id] || isCompleting}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-all duration-300"
            >
              <span>
                {currentQuestionIndex === selectedAssessment.questions.length - 1 
                  ? (isCompleting ? 'Completing...' : 'Complete') 
                  : 'Next'
                }
              </span>
              {currentQuestionIndex === selectedAssessment.questions.length - 1 ? (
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

  // Assessment selection screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="flex items-center space-x-3 max-w-4xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div>
            <h1 className="text-xl font-bold text-gray-800">Assessments & Growth</h1>
            <p className="text-sm text-gray-600">Discover insights about yourself</p>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Explore Your <span className="gradient-text">Inner World</span>
            </h2>
            <p className="text-lg text-gray-600">
              Take personalized assessments to unlock insights and earn crystals
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {assessments.map((assessment, index) => {
              const CategoryIcon = getCategoryIcon(assessment.category)
              const categoryColor = getCategoryColor(assessment.category)
              
              return (
                <motion.div
                  key={assessment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="glass liquid-morph p-6 hover:glass-strong transition-all duration-300 group cursor-pointer"
                  onClick={() => handleStartAssessment(assessment)}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${categoryColor} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                      <CategoryIcon className="w-6 h-6 text-white" />
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {assessment.is_premium && (
                        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                          Premium
                        </div>
                      )}
                      <div className="flex items-center space-x-1 text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span className="text-xs">{assessment.estimated_duration}min</span>
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 group-hover:text-purple-700 transition-colors">
                    {assessment.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">
                    {assessment.description}
                  </p>

                  {/* Category badge */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-purple-600 bg-purple-100 px-3 py-1 rounded-full">
                      {assessment.category}
                    </span>
                    
                    <div className="flex items-center space-x-1 text-gray-400 group-hover:text-purple-600 transition-colors">
                      <span className="text-xs">Start</span>
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Potential crystals */}
                  <div className="mt-4 pt-4 border-t border-gray-200/50 flex items-center justify-center">
                    <div className="flex items-center space-x-2 text-yellow-600">
                      <Award className="w-4 h-4" />
                      <span className="text-sm font-medium">Earn up to 20 crystals</span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* Empty state */}
          {assessments.length === 0 && (
            <div className="text-center py-16">
              <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No assessments available</h3>
              <p className="text-gray-500">Check back soon for new growth opportunities</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Question input component
function QuestionInput({ 
  question, 
  value, 
  onChange 
}: { 
  question: Question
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
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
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

    case 'scale':
      return (
        <div className="space-y-6">
          <div className="text-center">
            <div className="text-4xl font-bold gradient-text mb-2">
              {value || question.scale_min || 1}
            </div>
            <div className="flex justify-between text-sm text-gray-500">
              <span>{question.scale_labels?.[0] || 'Low'}</span>
              <span>{question.scale_labels?.[1] || 'High'}</span>
            </div>
          </div>
          
          <input
            type="range"
            min={question.scale_min || 1}
            max={question.scale_max || 10}
            value={value || question.scale_min || 1}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full h-3 bg-white/30 rounded-lg appearance-none cursor-pointer slider-thumb"
          />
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
            Drag to reorder from most important (top) to least important (bottom)
          </p>
          {/* Simplified ranking - would need drag and drop library for full implementation */}
          {question.options?.map((option, index) => (
            <div
              key={index}
              className="glass liquid-morph p-4 rounded-2xl cursor-move flex items-center space-x-3"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                {index + 1}
              </div>
              <span className="text-gray-700">{option}</span>
            </div>
          ))}
        </div>
      )

    default:
      return <div>Unsupported question type</div>
  }
}