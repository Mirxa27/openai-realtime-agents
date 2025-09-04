'use client'

import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Mic, 
  MicOff, 
  MessageCircle, 
  Send, 
  ArrowLeft, 
  Volume2, 
  VolumeX,
  Sparkles,
  Heart,
  Brain,
  Zap
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { generateDynamicHeadline } from '@/app/lib/utils'
import { useNewomenSession } from '@/app/hooks/useNewomenSession'
import toast from 'react-hot-toast'

interface NewomenChatProps {
  onBack: () => void
}

interface ChatMessage {
  id: string
  content: string
  sender: 'user' | 'assistant'
  timestamp: Date
  emotion?: 'happy' | 'sad' | 'thoughtful' | 'excited' | 'calm'
  crystalsEarned?: number
}

export default function NewomenChat({ onBack }: NewomenChatProps) {
  const { profile, updateProfile } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const [sessionStatus, setSessionStatus] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected')
  const [dynamicHeadline, setDynamicHeadline] = useState('')
  const [sessionDuration, setSessionDuration] = useState(0)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const sessionStartTime = useRef<Date | null>(null)

  // Initialize with dynamic headline
  useEffect(() => {
    setDynamicHeadline(generateDynamicHeadline())
  }, [])

  // Session timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (sessionStatus === 'connected' && sessionStartTime.current) {
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - sessionStartTime.current!.getTime()) / 1000 / 60)
        setSessionDuration(elapsed)
      }, 60000) // Update every minute
    }
    return () => clearInterval(interval)
  }, [sessionStatus])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const {
    connect,
    disconnect,
    sendUserText,
    interrupt,
    mute,
    status: realtimeStatus,
    isListening,
    isSpeaking
  } = useNewomenSession({
    onConnectionChange: (status) => {
      setSessionStatus(status)
      if (status === 'connected') {
        sessionStartTime.current = new Date()
        // Add welcome message
        addMessage({
          content: `Hello! I'm NewMe, your AI companion. ${dynamicHeadline} How are you feeling today?`,
          sender: 'assistant',
          emotion: 'calm'
        })
      }
    },
    onAssistantMessage: (content: string) => {
      addMessage({
        content,
        sender: 'assistant',
        emotion: detectEmotion(content)
      })
    },
    onUserMessage: (content: string) => {
      addMessage({
        content,
        sender: 'user'
      })
    },
    onCrystalsAwarded: (amount: number, reason: string) => {
      addMessage({
        content: `🎉 You earned ${amount} crystals! ${reason}`,
        sender: 'assistant',
        emotion: 'excited',
        crystalsEarned: amount
      })
      
      // Update user crystals
      if (profile) {
        updateProfile({
          crystals: profile.crystals + amount,
          experience_points: profile.experience_points + amount * 10
        })
      }
    }
  })

  const addMessage = (messageData: Omit<ChatMessage, 'id' | 'timestamp'>) => {
    const message: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...messageData
    }
    setMessages(prev => [...prev, message])
  }

  const detectEmotion = (content: string): ChatMessage['emotion'] => {
    // Simple emotion detection based on content
    if (content.includes('congratulations') || content.includes('amazing') || content.includes('wonderful')) {
      return 'excited'
    } else if (content.includes('sorry') || content.includes('difficult') || content.includes('challenging')) {
      return 'thoughtful'
    } else if (content.includes('love') || content.includes('heart') || content.includes('beautiful')) {
      return 'happy'
    } else if (content.includes('breathe') || content.includes('calm') || content.includes('peaceful')) {
      return 'calm'
    }
    return 'thoughtful'
  }

  const handleSendText = () => {
    if (!inputText.trim()) return
    
    addMessage({
      content: inputText,
      sender: 'user'
    })
    
    sendUserText(inputText)
    setInputText('')
  }

  const handleVoiceToggle = async () => {
    if (sessionStatus === 'disconnected') {
      await connect()
      setIsVoiceMode(true)
    } else if (sessionStatus === 'connected') {
      if (isVoiceMode) {
        setIsVoiceMode(false)
      } else {
        setIsVoiceMode(true)
      }
    }
  }

  const handleDisconnect = async () => {
    await disconnect()
    setIsVoiceMode(false)
    
    // Update session duration
    if (sessionStartTime.current && profile) {
      const duration = Math.ceil((Date.now() - sessionStartTime.current.getTime()) / 1000 / 60)
      const remainingMinutes = Math.max(0, profile.minutes_remaining - duration)
      
      await updateProfile({
        minutes_used: profile.minutes_used + duration,
        minutes_remaining: remainingMinutes,
        total_sessions: profile.total_sessions + 1,
        last_active_at: new Date().toISOString()
      })
    }
  }

  const getEmotionIcon = (emotion?: ChatMessage['emotion']) => {
    switch (emotion) {
      case 'happy': return '😊'
      case 'excited': return '🎉'
      case 'thoughtful': return '🤔'
      case 'calm': return '😌'
      case 'sad': return '💙'
      default: return '💭'
    }
  }

  const getEmotionColor = (emotion?: ChatMessage['emotion']) => {
    switch (emotion) {
      case 'happy': return 'from-yellow-400 to-orange-400'
      case 'excited': return 'from-pink-400 to-purple-400'
      case 'thoughtful': return 'from-blue-400 to-indigo-400'
      case 'calm': return 'from-green-400 to-teal-400'
      case 'sad': return 'from-blue-400 to-cyan-400'
      default: return 'from-gray-400 to-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex flex-col">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-gray-800">NewMe</h1>
              <p className="text-xs text-gray-600">
                {sessionStatus === 'connected' ? 'Connected' : 'Ready to chat'}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {profile && (
            <div className="glass liquid-morph px-3 py-1 rounded-xl">
              <span className="text-sm font-medium text-purple-700">
                {profile.minutes_remaining}min
              </span>
            </div>
          )}
          
          <button
            onClick={() => mute(!isSpeaking)}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            {isSpeaking ? (
              <Volume2 className="w-5 h-5 text-gray-700" />
            ) : (
              <VolumeX className="w-5 h-5 text-gray-700" />
            )}
          </button>
        </div>
      </header>

      {/* Dynamic Headline */}
      <div className="px-4 py-6 text-center">
        <motion.h2
          key={dynamicHeadline}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-bold gradient-text"
        >
          {dynamicHeadline}
        </motion.h2>
      </div>

      {/* Messages */}
      <div className="flex-1 px-4 pb-4 overflow-y-auto">
        <div className="space-y-4 max-w-4xl mx-auto">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs sm:max-w-md lg:max-w-lg ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
                  {message.sender === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-2">
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getEmotionColor(message.emotion)}`} />
                      <span className="text-xs text-gray-500">
                        NewMe {getEmotionIcon(message.emotion)}
                      </span>
                    </div>
                  )}
                  
                  <div
                    className={`glass liquid-morph p-4 rounded-3xl ${
                      message.sender === 'user'
                        ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white ml-4'
                        : 'bg-white/40 text-gray-800 mr-4'
                    }`}
                  >
                    <p className="text-sm leading-relaxed">{message.content}</p>
                    
                    {message.crystalsEarned && (
                      <div className="mt-2 flex items-center space-x-1">
                        <Sparkles className="w-4 h-4 text-yellow-500" />
                        <span className="text-xs font-semibold">+{message.crystalsEarned} crystals</span>
                      </div>
                    )}
                  </div>
                  
                  <div className={`text-xs text-gray-500 mt-1 ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="glass-strong backdrop-blur-xl border-t border-white/20 p-4">
        <div className="max-w-4xl mx-auto">
          {/* Mode Toggle */}
          <div className="flex items-center justify-center mb-4">
            <div className="glass liquid-morph p-1 rounded-2xl flex">
              <button
                onClick={() => setIsVoiceMode(false)}
                className={`px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  !isVoiceMode
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm font-medium">Text</span>
              </button>
              <button
                onClick={() => setIsVoiceMode(true)}
                className={`px-4 py-2 rounded-xl transition-all duration-300 flex items-center space-x-2 ${
                  isVoiceMode
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <Mic className="w-4 h-4" />
                <span className="text-sm font-medium">Voice</span>
              </button>
            </div>
          </div>

          {/* Voice Mode */}
          {isVoiceMode ? (
            <div className="text-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleVoiceToggle}
                disabled={!profile || profile.minutes_remaining <= 0}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                  sessionStatus === 'connected'
                    ? isListening
                      ? 'bg-gradient-to-br from-red-500 to-pink-500 shadow-2xl'
                      : 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-xl'
                    : 'bg-gradient-to-br from-purple-600 to-pink-600 shadow-lg hover:shadow-xl'
                } ${sessionStatus === 'connected' ? 'voice-pulse' : ''}`}
              >
                {sessionStatus === 'connected' ? (
                  isListening ? (
                    <MicOff className="w-10 h-10 text-white" />
                  ) : (
                    <Mic className="w-10 h-10 text-white" />
                  )
                ) : (
                  <Mic className="w-10 h-10 text-white" />
                )}
                
                {/* Pulse rings for active session */}
                {sessionStatus === 'connected' && (
                  <>
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 animate-ping opacity-20" />
                    <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 animate-ping opacity-20" style={{ animationDelay: '0.5s' }} />
                  </>
                )}
              </motion.button>

              <div className="mt-4">
                <p className="text-sm text-gray-600 mb-2">
                  {sessionStatus === 'connected'
                    ? isListening
                      ? 'Listening... Tap to stop'
                      : 'Tap to speak'
                    : 'Tap to start voice conversation'
                  }
                </p>
                
                {sessionStatus === 'connected' && (
                  <div className="flex items-center justify-center space-x-4 text-xs text-gray-500">
                    <span>Session: {sessionDuration}min</span>
                    <button
                      onClick={handleDisconnect}
                      className="text-red-500 hover:text-red-600 font-medium"
                    >
                      End Session
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Text Mode */
            <div className="flex items-center space-x-3">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendText()}
                  placeholder="Share what's on your mind..."
                  className="w-full px-4 py-4 glass liquid-morph border-0 rounded-2xl placeholder-gray-500 text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400 transition-all pr-12"
                  disabled={!profile || profile.minutes_remaining <= 0}
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                  <Heart className="w-4 h-4 text-pink-400" />
                  <Brain className="w-4 h-4 text-purple-400" />
                  <Zap className="w-4 h-4 text-yellow-400" />
                </div>
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSendText}
                disabled={!inputText.trim() || !profile || profile.minutes_remaining <= 0}
                className="p-4 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl text-white shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>
          )}

          {/* Usage Warning */}
          {profile && profile.minutes_remaining <= 5 && profile.minutes_remaining > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 glass liquid-morph p-3 rounded-2xl text-center"
            >
              <p className="text-sm text-orange-600 font-medium">
                ⚠️ Only {profile.minutes_remaining} minutes remaining. Consider upgrading for more time!
              </p>
            </motion.div>
          )}

          {profile && profile.minutes_remaining <= 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 glass-strong liquid-morph p-4 rounded-2xl text-center"
            >
              <p className="text-sm text-red-600 font-medium mb-2">
                You've used all your minutes for this tier.
              </p>
              <button className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-2 rounded-xl font-semibold text-sm hover:shadow-lg transition-all duration-300">
                Upgrade Plan
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}