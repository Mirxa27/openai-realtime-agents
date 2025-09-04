import React, { Suspense } from 'react'
import { TranscriptProvider } from "@/app/contexts/TranscriptContext"
import { EventProvider } from "@/app/contexts/EventContext"
import { AuthProvider } from "@/app/contexts/AuthContext"
import { Toaster } from 'react-hot-toast'
import CompatibilityChallenge from '@/app/components/CompatibilityChallenge'

interface PageProps {
  params: {
    sessionLink: string
  }
}

export default function CompatibilityPage({ params }: PageProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="glass liquid-morph p-8 rounded-3xl text-center">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading compatibility challenge...</p>
        </div>
      </div>
    }>
      <AuthProvider>
        <TranscriptProvider>
          <EventProvider>
            <CompatibilityChallenge 
              sessionLink={params.sessionLink}
              onComplete={(results) => {
                console.log('Compatibility challenge completed:', results)
              }}
            />
            <Toaster 
              position="top-center"
              toastOptions={{
                className: 'glass liquid-morph',
                style: {
                  background: 'rgba(255, 255, 255, 0.4)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  color: '#374151'
                }
              }}
            />
          </EventProvider>
        </TranscriptProvider>
      </AuthProvider>
    </Suspense>
  )
}