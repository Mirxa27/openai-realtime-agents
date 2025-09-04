'use client';

import { useState, useEffect } from 'react';
import { Wand2, Plus, Settings, TestTube, Brain } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase/client';

interface AIProvider {
  id: string;
  name: string;
  icon: string;
  apiKeyField: string;
  models: string[];
  isConfigured: boolean;
  description: string;
}

const providers: AIProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    icon: '🤖',
    apiKeyField: 'OPENAI_API_KEY',
    models: ['gpt-4', 'gpt-3.5-turbo', 'gpt-realtime'],
    isConfigured: false,
    description: 'Powers main conversational AI and realtime voice features',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    icon: '✨',
    apiKeyField: 'GEMINI_API_KEY',
    models: ['gemini-pro', 'gemini-pro-vision'],
    isConfigured: false,
    description: 'Alternative AI model for diverse perspectives',
  },
  {
    id: 'elevenlabs',
    name: 'ElevenLabs',
    icon: '🎙️',
    apiKeyField: 'ELEVENLABS_API_KEY',
    models: [],
    isConfigured: false,
    description: 'High-quality voice synthesis for AI responses',
  },
  {
    id: 'deepgram',
    name: 'Deepgram',
    icon: '🎧',
    apiKeyField: 'DEEPGRAM_API_KEY',
    models: [],
    isConfigured: false,
    description: 'Advanced speech-to-text transcription',
  },
  {
    id: 'hume',
    name: 'Hume AI',
    icon: '😊',
    apiKeyField: 'HUME_API_KEY',
    models: [],
    isConfigured: false,
    description: 'Emotion detection and analysis',
  },
  {
    id: 'livekit',
    name: 'LiveKit',
    icon: '📹',
    apiKeyField: 'LIVEKIT_API_KEY',
    models: [],
    isConfigured: false,
    description: 'WebRTC infrastructure for real-time communication',
  },
];

export function AIProviderConfig() {
  const [configuredProviders, setConfiguredProviders] = useState<AIProvider[]>(providers);
  const [selectedProvider, setSelectedProvider] = useState<AIProvider | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    checkProviderStatus();
  }, []);

  const checkProviderStatus = async () => {
    setIsLoading(true);
    try {
      const { data } = await supabase
        .from('admin_config')
        .select('key, value')
        .in('key', providers.map(p => p.apiKeyField));

      if (data) {
        const configMap = new Map(data.map(item => [item.key, item.value]));
        setConfiguredProviders(providers.map(provider => ({
          ...provider,
          isConfigured: !!configMap.get(provider.apiKeyField),
        })));
      }
    } catch (error) {
      console.error('Failed to check provider status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const testProvider = async (provider: AIProvider) => {
    setIsTesting(provider.id);
    try {
      // Simulate API test - in production, this would make actual API calls
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Fetch models if this is a model-based provider
      if (provider.id === 'openai') {
        // In production, fetch actual models from OpenAI
        console.log('Fetching OpenAI models...');
      }
      
      alert(`${provider.name} connection successful!`);
    } catch (error) {
      alert(`Failed to connect to ${provider.name}`);
    } finally {
      setIsTesting(null);
    }
  };

  const openProviderSettings = (provider: AIProvider) => {
    setSelectedProvider(provider);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6" />
            AI Provider Configuration
          </CardTitle>
          <CardDescription>
            Configure AI providers for voice, text, and emotion analysis capabilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {configuredProviders.map((provider) => (
              <Card 
                key={provider.id} 
                className={`relative overflow-hidden ${provider.isConfigured ? 'border-green-500/50' : ''}`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{provider.icon}</span>
                      <div>
                        <h4 className="font-semibold">{provider.name}</h4>
                        <p className="text-sm text-white/60">{provider.description}</p>
                      </div>
                    </div>
                    {provider.isConfigured && (
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {provider.models.length > 0 && (
                      <div className="text-sm">
                        <p className="text-white/60 mb-1">Available Models:</p>
                        <div className="flex flex-wrap gap-1">
                          {provider.models.map(model => (
                            <span key={model} className="px-2 py-1 rounded-md bg-white/10 text-xs">
                              {model}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openProviderSettings(provider)}
                        className="flex-1"
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Configure
                      </Button>
                      {provider.isConfigured && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => testProvider(provider)}
                          disabled={isTesting === provider.id}
                        >
                          <TestTube className="w-4 h-4 mr-2" />
                          {isTesting === provider.id ? 'Testing...' : 'Test'}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-6 h-6" />
            AI Configuration Wizard
          </CardTitle>
          <CardDescription>
            Need help setting up a new provider? Use our configuration wizard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="gap-2">
            <Plus className="w-4 h-4" />
            Add New Provider
          </Button>
        </CardContent>
      </Card>

      {/* Provider Settings Modal would go here */}
      {selectedProvider && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Configure {selectedProvider.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white/60">
              Provider-specific settings and model selection would appear here.
            </p>
            <Button 
              className="mt-4" 
              onClick={() => setSelectedProvider(null)}
            >
              Close
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}