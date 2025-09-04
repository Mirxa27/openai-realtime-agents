'use client'

import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Settings, 
  Users, 
  Brain, 
  Database, 
  CreditCard,
  Mail,
  Palette,
  Shield,
  BarChart3,
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Zap,
  Globe,
  X
} from 'lucide-react'
import { useAuth } from '@/app/contexts/AuthContext'
import { supabase, createServerClient } from '@/app/lib/supabase'
import toast from 'react-hot-toast'

interface AdminPanelProps {
  onBack: () => void
}

interface AIProvider {
  id: string
  name: string
  provider_type: 'llm' | 'tts' | 'stt' | 'emotion'
  api_key_encrypted: string
  api_endpoint?: string
  models_available: string[]
  is_active: boolean
  configuration: any
}

interface EnvironmentVariable {
  id: string
  key: string
  value_encrypted?: string
  category: string
  description: string
  is_required: boolean
  is_sensitive: boolean
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const { user } = useAuth()
  const [activeSection, setActiveSection] = useState<string>('overview')
  const [aiProviders, setAiProviders] = useState<AIProvider[]>([])
  const [envVariables, setEnvVariables] = useState<EnvironmentVariable[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [analytics, setAnalytics] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({})

  // Check admin access
  useEffect(() => {
    if (!user || user.email !== 'admin@newomen.com') {
      toast.error('Access denied')
      onBack()
      return
    }
    loadAdminData()
  }, [user])

  const loadAdminData = async () => {
    try {
      // Load AI providers
      const { data: providersData, error: providersError } = await supabase
        .from('ai_providers')
        .select('*')
        .order('created_at', { ascending: false })

      if (providersError) throw providersError
      setAiProviders(providersData || [])

      // Load environment variables
      const { data: envData, error: envError } = await supabase
        .from('environment_settings')
        .select('*')
        .order('category', { ascending: true })

      if (envError) throw envError
      setEnvVariables(envData || [])

      // Load user analytics
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, email, full_name, subscription_tier, created_at, last_active_at, total_sessions')
        .order('created_at', { ascending: false })
        .limit(100)

      if (usersError) throw usersError
      setUsers(usersData || [])

      // Calculate analytics
      const totalUsers = usersData?.length || 0
      const activeUsers = usersData?.filter((u: any) => {
        const lastActive = u.last_active_at ? new Date(u.last_active_at) : null
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        return lastActive && lastActive > weekAgo
      }).length || 0

      const subscriptionBreakdown = usersData?.reduce((acc: any, user: any) => {
        acc[user.subscription_tier] = (acc[user.subscription_tier] || 0) + 1
        return acc
      }, {} as Record<string, number>) || {}

      setAnalytics({
        totalUsers,
        activeUsers,
        subscriptionBreakdown
      })

    } catch (error) {
      console.error('Error loading admin data:', error)
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  const handleAddAIProvider = async (providerData: Partial<AIProvider>) => {
    try {
      const { data, error } = await supabase
        .from('ai_providers')
        .insert({
          name: providerData.name!,
          provider_type: providerData.provider_type!,
          api_key_encrypted: btoa(providerData.api_key_encrypted!), // Simple encoding
          api_endpoint: providerData.api_endpoint,
          models_available: [],
          is_active: true,
          configuration: providerData.configuration || {}
        } as any)
        .select()
        .single()

      if (error) throw error

      setAiProviders(prev => [data, ...prev])
      toast.success('AI provider added successfully!')

      // Auto-fetch models
      await fetchModelsForProvider(data.id)
      
    } catch (error) {
      console.error('Error adding AI provider:', error)
      toast.error('Failed to add AI provider')
    }
  }

  const fetchModelsForProvider = async (providerId: string) => {
    try {
      // This would integrate with each provider's API to fetch available models
      // For now, we'll use placeholder data
      const models = ['gpt-4', 'gpt-3.5-turbo'] // Placeholder

      const { error } = await supabase
        .from('ai_providers')
        .update({ models_available: models } as any)
        .eq('id', providerId)

      if (error) throw error

      toast.success('Models fetched successfully!')
      loadAdminData() // Refresh data
      
    } catch (error) {
      console.error('Error fetching models:', error)
      toast.error('Failed to fetch models')
    }
  }

  const handleUpdateEnvironmentVariable = async (envVar: EnvironmentVariable, newValue: string) => {
    try {
      const { error } = await supabase
        .from('environment_settings')
        .update({
          value_encrypted: btoa(newValue), // Simple encoding
          updated_at: new Date().toISOString()
        } as any)
        .eq('id', envVar.id)

      if (error) throw error

      toast.success('Environment variable updated!')
      loadAdminData() // Refresh data
      
    } catch (error) {
      console.error('Error updating environment variable:', error)
      toast.error('Failed to update environment variable')
    }
  }

  const adminSections = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'ai_providers', name: 'AI Providers', icon: Brain },
    { id: 'environment', name: 'Environment', icon: Settings },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'content', name: 'Content', icon: Edit },
    { id: 'payments', name: 'Payments', icon: CreditCard },
    { id: 'branding', name: 'Branding', icon: Palette }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="glass liquid-morph p-8 rounded-3xl text-center">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="glass-strong backdrop-blur-xl border-b border-white/20 px-4 py-4">
        <div className="flex items-center space-x-3 max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="p-2 glass liquid-morph rounded-xl hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
            <p className="text-sm text-gray-600">Manage Newomen Platform</p>
          </div>

          <div className="glass liquid-morph px-4 py-2 rounded-xl">
            <span className="text-sm font-medium text-purple-700">Admin Access</span>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 glass backdrop-blur-xl border-r border-white/20 min-h-screen p-4">
          <nav className="space-y-2">
            {adminSections.map(section => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 ${
                  activeSection === section.id
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-gray-700 hover:bg-white/20'
                }`}
              >
                <section.icon className="w-5 h-5" />
                <span className="font-medium">{section.name}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          {activeSection === 'overview' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Platform Overview</h2>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="glass liquid-morph p-6 text-center">
                    <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-gray-800">{analytics.totalUsers}</div>
                    <div className="text-sm text-gray-600">Total Users</div>
                  </div>

                  <div className="glass liquid-morph p-6 text-center">
                    <Zap className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-gray-800">{analytics.activeUsers}</div>
                    <div className="text-sm text-gray-600">Active This Week</div>
                  </div>

                  <div className="glass liquid-morph p-6 text-center">
                    <CreditCard className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-gray-800">
                      {analytics.subscriptionBreakdown?.growth + analytics.subscriptionBreakdown?.transformation || 0}
                    </div>
                    <div className="text-sm text-gray-600">Paid Subscribers</div>
                  </div>

                  <div className="glass liquid-morph p-6 text-center">
                    <Brain className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                    <div className="text-3xl font-bold text-gray-800">{aiProviders.length}</div>
                    <div className="text-sm text-gray-600">AI Providers</div>
                  </div>
                </div>

                {/* Subscription Breakdown */}
                <div className="glass liquid-morph p-6 rounded-3xl">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Subscription Distribution</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-600">
                        {analytics.subscriptionBreakdown?.discovery || 0}
                      </div>
                      <div className="text-sm text-gray-500">Discovery</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {analytics.subscriptionBreakdown?.growth || 0}
                      </div>
                      <div className="text-sm text-gray-500">Growth</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-pink-600">
                        {analytics.subscriptionBreakdown?.transformation || 0}
                      </div>
                      <div className="text-sm text-gray-500">Transformation</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'ai_providers' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">AI Providers</h2>
                <button className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300">
                  <Plus className="w-5 h-5" />
                  <span>Add Provider</span>
                </button>
              </div>

              {/* Provider Cards */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {aiProviders.map((provider, index) => (
                  <motion.div
                    key={provider.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="glass liquid-morph p-6 hover:glass-strong transition-all duration-300"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800">{provider.name}</h3>
                      <div className={`w-3 h-3 rounded-full ${
                        provider.is_active ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-600">Type</label>
                        <p className="text-gray-800 capitalize">{provider.provider_type}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-600">API Key</label>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-800 font-mono text-sm">
                            {showApiKey[provider.id] 
                              ? atob(provider.api_key_encrypted) 
                              : '••••••••••••••••'
                            }
                          </span>
                          <button
                            onClick={() => setShowApiKey(prev => ({
                              ...prev,
                              [provider.id]: !prev[provider.id]
                            }))}
                            className="p-1 hover:bg-white/20 rounded"
                          >
                            {showApiKey[provider.id] ? (
                              <EyeOff className="w-4 h-4 text-gray-500" />
                            ) : (
                              <Eye className="w-4 h-4 text-gray-500" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-600">Models</label>
                        <p className="text-gray-800 text-sm">
                          {provider.models_available.length > 0 
                            ? provider.models_available.join(', ')
                            : 'No models fetched'
                          }
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 mt-6">
                      <button
                        onClick={() => fetchModelsForProvider(provider.id)}
                        className="flex-1 flex items-center justify-center space-x-2 py-2 px-3 glass liquid-morph rounded-xl hover:bg-white/30 transition-colors"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span className="text-sm">Fetch Models</span>
                      </button>
                      
                      <button className="p-2 glass liquid-morph rounded-xl hover:bg-white/30 transition-colors">
                        <Edit className="w-4 h-4 text-gray-600" />
                      </button>
                      
                      <button className="p-2 glass liquid-morph rounded-xl hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Add Provider Form */}
              <div className="glass liquid-morph p-8 rounded-3xl">
                <h3 className="text-xl font-semibold text-gray-800 mb-6">Add New AI Provider</h3>
                <AddProviderForm onSubmit={handleAddAIProvider} />
              </div>
            </div>
          )}

          {activeSection === 'environment' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Environment Variables</h2>
                <div className="flex items-center space-x-3">
                  <button className="flex items-center space-x-2 glass liquid-morph px-4 py-2 rounded-xl hover:bg-white/30 transition-colors">
                    <Globe className="w-5 h-5" />
                    <span className="text-sm font-medium">Deploy to Vercel</span>
                  </button>
                  <button className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300">
                    <Plus className="w-5 h-5" />
                    <span>Add Variable</span>
                  </button>
                </div>
              </div>

              {/* Environment Variables by Category */}
              <EnvironmentVariablesManager 
                variables={envVariables}
                onUpdate={handleUpdateEnvironmentVariable}
              />
            </div>
          )}

          {activeSection === 'users' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
              
              <div className="glass liquid-morph rounded-3xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-white/20">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">User</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Subscription</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Sessions</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Last Active</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user, index) => (
                        <tr key={user.id} className={index % 2 === 0 ? 'bg-white/10' : ''}>
                          <td className="px-6 py-4">
                            <div>
                              <div className="font-medium text-gray-800">{user.full_name || 'No name'}</div>
                              <div className="text-sm text-gray-600">{user.email}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              user.subscription_tier === 'transformation' 
                                ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white'
                                : user.subscription_tier === 'growth'
                                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                                  : 'bg-gray-200 text-gray-700'
                            }`}>
                              {user.subscription_tier}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-gray-800">{user.total_sessions || 0}</td>
                          <td className="px-6 py-4 text-gray-800">
                            {user.last_active_at 
                              ? new Date(user.last_active_at).toLocaleDateString()
                              : 'Never'
                            }
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 hover:bg-white/20 rounded">
                                <Eye className="w-4 h-4 text-gray-600" />
                              </button>
                              <button className="p-1 hover:bg-white/20 rounded">
                                <Edit className="w-4 h-4 text-gray-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Add Provider Form Component
function AddProviderForm({ onSubmit }: { onSubmit: (data: Partial<AIProvider>) => void }) {
  const [formData, setFormData] = useState({
    name: '',
    provider_type: 'llm' as AIProvider['provider_type'],
    api_key: '',
    api_endpoint: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: formData.name,
      provider_type: formData.provider_type,
      api_key_encrypted: formData.api_key,
      api_endpoint: formData.api_endpoint
    })
    setFormData({ name: '', provider_type: 'llm', api_key: '', api_endpoint: '' })
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Provider Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="OpenAI, ElevenLabs, etc."
          className="w-full px-4 py-3 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
        <select
          value={formData.provider_type}
          onChange={(e) => setFormData(prev => ({ ...prev, provider_type: e.target.value as any }))}
          className="w-full px-4 py-3 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
        >
          <option value="llm">Large Language Model</option>
          <option value="tts">Text-to-Speech</option>
          <option value="stt">Speech-to-Text</option>
          <option value="emotion">Emotion Detection</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">API Key</label>
        <input
          type="password"
          value={formData.api_key}
          onChange={(e) => setFormData(prev => ({ ...prev, api_key: e.target.value }))}
          placeholder="Enter API key"
          className="w-full px-4 py-3 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">API Endpoint (Optional)</label>
        <input
          type="url"
          value={formData.api_endpoint}
          onChange={(e) => setFormData(prev => ({ ...prev, api_endpoint: e.target.value }))}
          placeholder="https://api.example.com"
          className="w-full px-4 py-3 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
        />
      </div>

      <div className="md:col-span-2">
        <button
          type="submit"
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300"
        >
          Add Provider
        </button>
      </div>
    </form>
  )
}

// Environment Variables Manager Component
function EnvironmentVariablesManager({ 
  variables, 
  onUpdate 
}: { 
  variables: EnvironmentVariable[]
  onUpdate: (envVar: EnvironmentVariable, newValue: string) => void 
}) {
  const [editingVar, setEditingVar] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const categories = ['Database', 'AI Providers', 'Payments', 'Email', 'Site Branding', 'Other Services']
  const groupedVariables = categories.reduce((acc, category) => {
    acc[category] = variables.filter(v => v.category === category)
    return acc
  }, {} as Record<string, EnvironmentVariable[]>)

  const handleEdit = (envVar: EnvironmentVariable) => {
    setEditingVar(envVar.id)
    setEditValue(envVar.value_encrypted ? atob(envVar.value_encrypted) : '')
  }

  const handleSave = (envVar: EnvironmentVariable) => {
    onUpdate(envVar, editValue)
    setEditingVar(null)
    setEditValue('')
  }

  return (
    <div className="space-y-6">
      {categories.map(category => (
        <div key={category} className="glass liquid-morph p-6 rounded-3xl">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">{category}</h3>
          
          <div className="space-y-4">
            {groupedVariables[category]?.map(envVar => (
              <div key={envVar.id} className="flex items-center space-x-4 p-4 bg-white/20 rounded-2xl">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-800">{envVar.key}</span>
                    {envVar.is_required && (
                      <span className="text-red-500 text-xs">*</span>
                    )}
                    {envVar.is_sensitive && (
                      <Shield className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{envVar.description}</p>
                  
                  {editingVar === envVar.id ? (
                    <div className="mt-2 flex items-center space-x-2">
                      <input
                        type={envVar.is_sensitive ? 'password' : 'text'}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="flex-1 px-3 py-2 glass liquid-morph border-0 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      />
                      <button
                        onClick={() => handleSave(envVar)}
                        className="p-2 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingVar(null)}
                        className="p-2 glass liquid-morph rounded-xl hover:bg-white/30 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="font-mono text-sm text-gray-700">
                        {envVar.value_encrypted 
                          ? (envVar.is_sensitive ? '••••••••••••' : atob(envVar.value_encrypted))
                          : 'Not set'
                        }
                      </span>
                    </div>
                  )}
                </div>
                
                {editingVar !== envVar.id && (
                  <button
                    onClick={() => handleEdit(envVar)}
                    className="p-2 glass liquid-morph rounded-xl hover:bg-white/30 transition-colors"
                  >
                    <Edit className="w-4 h-4 text-gray-600" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}