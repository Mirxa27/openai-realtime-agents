'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Crown, 
  Check, 
  Star, 
  Zap, 
  Clock,
  CreditCard,
  Gift,
  TrendingUp
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { getSubscriptionTierInfo } from '@/app/lib/utils'
import toast from 'react-hot-toast'

interface SubscriptionManagerProps {
  onBack: () => void
}

export default function SubscriptionManager({ onBack }: SubscriptionManagerProps) {
  const { user, profile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [selectedTier, setSelectedTier] = useState<string | null>(null)

  const subscriptionTiers = [
    {
      id: 'discovery',
      name: 'Discovery',
      price: 'Free',
      priceValue: 0,
      minutes: 10,
      description: 'Perfect for exploring the platform',
      features: [
        '10 minutes with NewMe',
        '5 free assessments',
        'Basic wellness resources',
        'Community access'
      ],
      popular: false,
      color: 'from-gray-400 to-gray-500'
    },
    {
      id: 'growth',
      name: 'Growth',
      price: '$22',
      priceValue: 22,
      minutes: 100,
      description: 'Accelerate your personal journey',
      features: [
        '100 minutes with NewMe',
        'All assessments & explorations',
        'Premium wellness resources',
        'Community challenges',
        'Progress analytics',
        'Priority support'
      ],
      popular: true,
      color: 'from-purple-600 to-pink-600'
    },
    {
      id: 'transformation',
      name: 'Transformation',
      price: '$222',
      priceValue: 222,
      minutes: 1000,
      description: 'Deep, sustained transformation',
      features: [
        '1000 minutes with NewMe',
        'Unlimited assessments',
        'Exclusive content library',
        'Advanced AI insights',
        'Personal growth coaching',
        'VIP community access',
        'Monthly progress reports',
        'Direct founder access'
      ],
      popular: false,
      color: 'from-yellow-400 to-orange-400'
    }
  ]

  const handleSubscribe = async (tierId: string) => {
    if (!user || !profile) {
      toast.error('Please sign in to subscribe')
      return
    }

    if (tierId === 'discovery') {
      toast('You\'re already on the Discovery tier!', { icon: 'ℹ️' })
      return
    }

    setLoading(true)
    setSelectedTier(tierId)

    try {
      const response = await fetch('/api/payments/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tier: tierId,
          userId: user.id
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create subscription')
      }

      const { approvalUrl, plan } = await response.json()

      if (approvalUrl) {
        // Redirect to PayPal for approval
        window.location.href = approvalUrl
      } else {
        throw new Error('No approval URL received')
      }

    } catch (error: any) {
      console.error('Subscription error:', error)
      toast.error(error.message || 'Failed to create subscription')
    } finally {
      setLoading(false)
      setSelectedTier(null)
    }
  }

  const currentTierInfo = profile ? getSubscriptionTierInfo(profile.subscription_tier) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="flex items-center space-x-3 max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">Subscription Plans</h1>
            <p className="text-sm text-gray-600">Choose your transformation journey</p>
          </div>

          {profile && (
            <div className="glass liquid-morph px-4 py-2 rounded-xl">
              <span className="text-sm font-medium text-purple-700">
                Current: {currentTierInfo?.name}
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="px-4 py-8 max-w-6xl mx-auto">
        {/* Current Subscription Status */}
        {profile && (
          <div className="glass liquid-morph p-6 rounded-3xl mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Subscription</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600 mb-1">
                  {profile.minutes_remaining}
                </div>
                <div className="text-sm text-gray-600">Minutes Remaining</div>
              </div>
              
              <div className="text-center">
                <div className={`text-3xl font-bold mb-1 ${
                  profile.subscription_status === 'active' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {profile.subscription_status.toUpperCase()}
                </div>
                <div className="text-sm text-gray-600">Status</div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-indigo-600 mb-1">
                  {currentTierInfo?.name}
                </div>
                <div className="text-sm text-gray-600">Current Plan</div>
              </div>
            </div>

            {profile.subscription_expires_at && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                <p className="text-sm text-yellow-700 text-center">
                  Subscription expires on {new Date(profile.subscription_expires_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Plans */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Choose Your <span className="gradient-text">Growth Path</span>
          </h2>
          <p className="text-xl text-gray-600">
            Unlock deeper transformation with more conversation time and exclusive features
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {subscriptionTiers.map((tier, index) => {
            const isCurrentTier = profile?.subscription_tier === tier.id
            const isUpgrade = profile && tier.priceValue > getSubscriptionTierInfo(profile.subscription_tier).price
            
            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`glass liquid-morph p-8 text-center relative hover:glass-strong transition-all duration-300 ${
                  tier.popular ? 'ring-2 ring-purple-400 scale-105' : ''
                } ${
                  isCurrentTier ? 'bg-gradient-to-br from-purple-100 to-pink-100' : ''
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}

                {isCurrentTier && (
                  <div className="absolute -top-3 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                    Current Plan
                  </div>
                )}
                
                {/* Icon */}
                <div className={`w-16 h-16 bg-gradient-to-br ${tier.color} rounded-3xl flex items-center justify-center mx-auto mb-6`}>
                  {tier.id === 'discovery' && <Gift className="w-8 h-8 text-white" />}
                  {tier.id === 'growth' && <TrendingUp className="w-8 h-8 text-white" />}
                  {tier.id === 'transformation' && <Crown className="w-8 h-8 text-white" />}
                </div>
                
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{tier.name}</h3>
                <div className="text-4xl font-bold gradient-text mb-2">{tier.price}</div>
                <div className="text-gray-600 mb-1">{tier.minutes} minutes</div>
                <p className="text-gray-600 text-sm mb-6">{tier.description}</p>
                
                <ul className="space-y-3 mb-8 text-left">
                  {tier.features.map((feature, i) => (
                    <li key={i} className="flex items-center text-gray-600">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <button
                  onClick={() => handleSubscribe(tier.id)}
                  disabled={loading || isCurrentTier}
                  className={`w-full py-4 rounded-2xl font-semibold transition-all duration-300 ${
                    isCurrentTier
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : tier.popular
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg transform hover:scale-105'
                        : 'glass liquid-morph text-purple-700 hover:glass-strong hover:text-purple-800'
                  } ${
                    loading && selectedTier === tier.id ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {loading && selectedTier === tier.id ? (
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Processing...
                    </div>
                  ) : isCurrentTier ? (
                    'Current Plan'
                  ) : tier.id === 'discovery' ? (
                    'Free Forever'
                  ) : isUpgrade ? (
                    `Upgrade to ${tier.name}`
                  ) : (
                    `Choose ${tier.name}`
                  )}
                </button>

                {/* Value proposition */}
                {tier.id !== 'discovery' && (
                  <div className="mt-4 text-xs text-gray-500">
                    ${(tier.priceValue / tier.minutes).toFixed(2)} per minute
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>

        {/* FAQ */}
        <div className="mt-16 glass liquid-morph p-8 rounded-3xl">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Frequently Asked Questions
          </h3>
          
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">How do minutes work?</h4>
              <p className="text-gray-600 text-sm">
                Minutes are used during active conversations with NewMe. Pauses and breaks don't count toward your usage.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Can I cancel anytime?</h4>
              <p className="text-gray-600 text-sm">
                Yes! You can cancel your subscription at any time. Your remaining minutes will stay active until expiration.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">What about unused minutes?</h4>
              <p className="text-gray-600 text-sm">
                Unused minutes roll over for up to 60 days, so you never lose your investment in growth.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Is my data secure?</h4>
              <p className="text-gray-600 text-sm">
                Absolutely. All conversations and personal data are encrypted and never shared with third parties.
              </p>
            </div>
          </div>
        </div>

        {/* Money-back guarantee */}
        <div className="mt-8 text-center">
          <div className="glass liquid-morph p-6 rounded-2xl inline-block">
            <div className="flex items-center space-x-3 text-green-600">
              <Check className="w-6 h-6" />
              <span className="font-semibold">30-Day Money-Back Guarantee</span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Not satisfied? Get a full refund within 30 days, no questions asked.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}