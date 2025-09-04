import { useCallback, useState } from 'react'
import { useAuth } from '@/app/contexts/AuthContext'

export interface NewomenSessionCallbacks {
  onConnectionChange?: (status: 'connected' | 'connecting' | 'disconnected') => void
  onAssistantMessage?: (content: string) => void
  onUserMessage?: (content: string) => void
  onCrystalsAwarded?: (amount: number, reason: string) => void
  onInsightDetected?: (insight: string, category: string) => void
  onError?: (error: string) => void
}

export function useNewomenSession(callbacks: NewomenSessionCallbacks = {}) {
  const { user, profile } = useAuth()
  const [status, setStatus] = useState<'connected' | 'connecting' | 'disconnected'>('disconnected')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)

  const updateStatus = useCallback((newStatus: typeof status) => {
    setStatus(newStatus)
    callbacks.onConnectionChange?.(newStatus)
  }, [callbacks])

  const connect = useCallback(async () => {
    if (!user || !profile) {
      callbacks.onError?.('User must be logged in to start a session')
      return
    }

    if (profile.minutes_remaining <= 0) {
      callbacks.onError?.('No minutes remaining. Please upgrade your subscription.')
      return
    }

    try {
      updateStatus('connecting')
      
      // Simulate connection for now
      setTimeout(() => {
        updateStatus('connected')
        callbacks.onAssistantMessage?.('Hello! I\'m NewMe, your AI companion. How are you feeling today?')
      }, 1000)

    } catch (error: any) {
      console.error('Connection error:', error)
      callbacks.onError?.(error.message || 'Failed to connect')
      updateStatus('disconnected')
    }
  }, [user, profile, callbacks, updateStatus])

  const disconnect = useCallback(async () => {
    updateStatus('disconnected')
    setIsListening(false)
    setIsSpeaking(false)
  }, [updateStatus])

  const sendUserText = useCallback(async (text: string) => {
    if (status !== 'connected') {
      callbacks.onError?.('Not connected to session')
      return
    }

    try {
      callbacks.onUserMessage?.(text)
      
      // Simulate AI response
      setTimeout(() => {
        const responses = [
          "That's really insightful. Tell me more about how that makes you feel.",
          "I hear you. What do you think might be behind that feeling?",
          "That sounds like an important realization. How does that connect to your growth journey?",
          "Thank you for sharing that with me. What would you like to explore next?",
          "I can sense the wisdom in your words. What patterns do you notice in your story?"
        ]
        const response = responses[Math.floor(Math.random() * responses.length)]
        callbacks.onAssistantMessage?.(response)
        
        // Sometimes award crystals
        if (Math.random() > 0.7) {
          callbacks.onCrystalsAwarded?.(5, "Sharing your authentic thoughts")
        }
      }, 1500)

    } catch (error: any) {
      console.error('Send text error:', error)
      callbacks.onError?.(error.message || 'Failed to send message')
    }
  }, [status, callbacks])

  const interrupt = useCallback(() => {
    if (status === 'connected') {
      setIsSpeaking(false)
    }
  }, [status])

  const mute = useCallback((muted: boolean) => {
    setIsListening(!muted)
  }, [])

  return {
    status,
    isListening,
    isSpeaking,
    connect,
    disconnect,
    sendUserText,
    interrupt,
    mute
  }
}